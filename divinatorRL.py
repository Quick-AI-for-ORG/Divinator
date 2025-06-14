import pandas as pd
import numpy as np
import re
from collections import defaultdict
from sentence_transformers import SentenceTransformer, util
from stable_baselines3 import PPO


class Divinator:
    def __init__(self, csv_path, rl_model_path=None, random_chance=0.25, use_embeddings=True, debug_mode=False):
        self.csv_path = csv_path
        self.df = pd.read_csv(csv_path)
        self.original_df = self.df.copy()
        self.traits = self.df.columns.drop('name').tolist()
        self.probabilities = np.full(len(self.df), 1 / len(self.df))
        self.asked_traits = []
        self.answer_log = []
        self.update_strength = 0.2
        self.random_chance = random_chance
        self.use_embeddings = use_embeddings
        self.debug_mode = debug_mode

        if rl_model_path:
            self.rl_model = PPO.load(rl_model_path)
            self.expected_obs_size = self.rl_model.observation_space.shape[0]
        else:
            self.rl_model = None

        self.trait_matrix = self.df[self.traits].values.astype(np.float32)
        self.trait_categories = self._create_category_mapping()
        self.excluded_categories = set()

        if self.use_embeddings:
            self.model = model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
            self.trait_text_map = {trait: self._prettify_trait(trait) for trait in self.traits}
            self.trait_embeddings = self.model.encode(
                list(self.trait_text_map.values()), convert_to_tensor=True
            )

    def _prettify_trait(self, trait):
        trait = trait.replace('_', ' ')
        if trait.startswith("powers "):
            return "has power: " + trait[7:]
        if trait.startswith("skin tone"):
            return "skin tone is " + trait[10:]
        return trait

    def _create_category_mapping(self):
        category_map = defaultdict(list)
        for trait in self.traits:
            parts = re.split(r'[ _]', trait)
            if len(parts) > 1:
                category = ' '.join(parts[:-1])
                category_map[category].append(trait)
            else:
                category_map[trait].append(trait)
        return category_map

    def normalize_probabilities(self):
        total = self.probabilities.sum()
        if total > 0:
            self.probabilities /= total

    def prune_characters(self, threshold=1e-5):
        mask = self.probabilities >= threshold
        self.df = self.df[mask]
        self.trait_matrix = self.trait_matrix[mask]
        self.probabilities = self.probabilities[mask]

    def _get_available_traits(self):
        available = []
        for trait in self.traits:
            if trait in self.asked_traits:
                continue
            category = next((c for c in self.trait_categories if trait in self.trait_categories[c]), None)
            if category and category in self.excluded_categories:
                continue
            available.append(trait)
        return available

    def pad_or_clip(self, arr, target_len):
        if len(arr) > target_len:
            return arr[:target_len]
        return np.pad(arr, (0, target_len - len(arr)), constant_values=0)

    def infer_obs_structure(self, expected_obs_size, num_traits, num_characters):
        for t in reversed(range(1, num_traits + 1)):
            c = expected_obs_size - 2 * t
            if 1 <= c <= num_characters:
                return t, c
        raise ValueError(f"Cannot infer (T, C) from obs size {expected_obs_size}")

    def select_next_question(self):
        available_traits = self._get_available_traits()
        if not available_traits:
            return None

        if self.rl_model:
            num_traits = len(self.traits)
            num_characters = len(self.original_df)

            max_traits, max_characters = self.infer_obs_structure(self.expected_obs_size, num_traits, num_characters)

            trait_encoded = np.array([self._encode_answer(t) for t in self.traits], dtype=np.float32)
            asked_mask = np.array([1.0 if t in self.asked_traits else 0.0 for t in self.traits], dtype=np.float32)
            probs = self.probabilities.astype(np.float32)

            trait_encoded = self.pad_or_clip(trait_encoded, max_traits)
            asked_mask = self.pad_or_clip(asked_mask, max_traits)
            probs = self.pad_or_clip(probs, max_characters)

            obs = np.concatenate([trait_encoded, asked_mask, probs]).astype(np.float32)

            if self.debug_mode:
                print(f"[DEBUG] RL Obs shape: {obs.shape}, expected: {self.expected_obs_size}")

            action, _ = self.rl_model.predict(obs)

            try:
                trait = self.traits[action]
            except IndexError:
                trait = np.random.choice(available_traits)

            if trait in self.asked_traits or trait not in available_traits:
                trait = np.random.choice(available_traits)
            return trait

        # Fallback: entropy or random
        if np.random.rand() < self.random_chance:
            return np.random.choice(available_traits)

        trait_indices = [self.traits.index(t) for t in available_traits]
        yes_probs = self.trait_matrix[:, trait_indices].T @ self.probabilities
        no_probs = 1 - yes_probs
        with np.errstate(divide='ignore', invalid='ignore'):
            entropy = -yes_probs * np.log2(yes_probs + 1e-10) - no_probs * np.log2(no_probs + 1e-10)
        return available_traits[np.nanargmax(entropy)]

    def _encode_answer(self, trait):
        for t, a in self.answer_log:
            if t == trait:
                if a == 'yes':
                    return 1
                elif a == 'no':
                    return -1
                else:
                    return 0.5
        return 0

    def update_probabilities(self, trait, answer):
        trait_idx = self.traits.index(trait)
        trait_values = self.trait_matrix[:, trait_idx]

        if answer == 'yes':
            likelihood = trait_values
        elif answer == 'no':
            likelihood = 1 - trait_values
        else:
            likelihood = 0.7 * trait_values + 0.3 * (1 - trait_values)

        self.probabilities *= likelihood
        self.normalize_probabilities()

        category = next((c for c in self.trait_categories if trait in self.trait_categories[c]), None)
        if category:
            self.excluded_categories.add(category)

    def identify_trait_from_question(self, question):
        question = question.lower()
        question_words = re.findall(r'\w+', question)

        scores = [(len(set(question_words) & set(trait.lower().split('_'))), trait) for trait in self.traits]
        scores.sort(reverse=True)
        if scores and scores[0][0] > 0:
            return scores[0][1], None

        if self.use_embeddings:
            q_emb = self.model.encode(question, convert_to_tensor=True)
            cosine_scores = util.cos_sim(q_emb, self.trait_embeddings)[0]
            best_idx = int(cosine_scores.argmax())
            best_score = float(cosine_scores[best_idx])
            if best_score > 0.4:
                return self.traits[best_idx], best_score

        return None, None

    def run_reverse_mode(self):
        chosen_row = self.original_df.sample(1).iloc[0]
        character_name = chosen_row['name']
        print("I've picked a character from the database. Try to guess who it is by asking yes/no questions!")

        if self.debug_mode:
            print(f"[DEBUG] picked {character_name}")

        while True:
            user_question = input("\nAsk a question (or type 'guess' to guess the character): ").strip().lower()

            if user_question == 'guess':
                user_guess = input("Who do you think it is? ").strip()
                if user_guess.lower() == character_name.lower():
                    print("🎉 Correct! You guessed it!")
                else:
                    print(f"❌ Nope! It was {character_name}.")
                break

            trait, score = self.identify_trait_from_question(user_question)
            if trait:
                value = chosen_row[trait]
                if value >= 0.7:
                    response = "Yes."
                elif value <= 0.3:
                    response = "No."
                else:
                    response = "Maybe."
                print(response)

                if self.debug_mode:
                    print(f"[DEBUG] Matched trait: {trait}")
                    if score is not None:
                        print(f"[DEBUG] Embedding similarity: {score:.2f}")
                    print(f"[DEBUG] Trait value for character: {value:.2f}")
                    print(f"[DEBUG] Responded with: {response}")
            else:
                print("🤔 I couldn't figure out what you're asking. Try rephrasing.")
                if self.debug_mode:
                    print(f"[DEBUG] No matching trait found for question: \"{user_question}\"")

    def save_corrections(self, correct_name):
        correct_idx = self.original_df.index[self.original_df['name'] == correct_name].tolist()

        if not correct_idx:
            print(f"Character '{correct_name}' not found. Adding new character to database...")
            new_character = {'name': correct_name}
            answered_traits = dict(self.answer_log)
            for trait in self.traits:
                if trait in answered_traits:
                    answer = answered_traits[trait]
                    if answer == 'yes':
                        new_val = 0.9
                    elif answer == 'no':
                        new_val = 0.1
                    else:
                        new_val = 0.5 + self.update_strength / 3
                else:
                    new_val = 0.5
                new_character[trait] = round(new_val, 3)
            self.original_df = pd.concat([self.original_df, pd.DataFrame([new_character])], ignore_index=True)
        else:
            correct_idx = correct_idx[0]
            for trait, answer in self.answer_log:
                current = self.original_df.at[correct_idx, trait]
                if answer == 'yes':
                    new_val = min(0.9, current + self.update_strength)
                elif answer == 'no':
                    new_val = max(0.1, current - self.update_strength)
                else:
                    new_val = np.clip(current + self.update_strength / 3, 0.1, 0.9)
                self.original_df.at[correct_idx, trait] = round(new_val, 3)

        self.original_df.to_csv(self.csv_path, index=False)
        print("Knowledge base updated with new information!")

    def run(self):
        while True:
            trait = self.select_next_question()
            if not trait or self.probabilities.max() > 0.9:
                break

            answer = input(f"Does the character have {trait}? (yes/no/maybe): ").lower()
            while answer not in ['yes', 'no', 'maybe']:
                answer = input("Please answer 'yes', 'no', or 'maybe': ").lower()

            self.answer_log.append((trait, answer))
            self.asked_traits.append(trait)
            self.update_probabilities(trait, answer)
            self.prune_characters()

            if self.debug_mode:
                top_idx = np.argmax(self.probabilities)
                guess = self.df.iloc[top_idx]['name']
                confidence = self.probabilities[top_idx]
                print(f"[DEBUG] I'm {confidence:.0%} sure it's {guess}.")

        top_idx = np.argmax(self.probabilities)
        guess = self.df.iloc[top_idx]['name']
        confidence = self.probabilities[top_idx]
        print(f"I'm {confidence:.0%} sure it's {guess}.")

        if input(f"I'm {confidence:.0%} sure it's {guess}. Correct? (y/n): ").lower() != 'y':
            correct_name = input("Who should it have been? ")
            self.save_corrections(correct_name)
        else:
            self.save_corrections(guess)
            print("Great! Thanks for playing!")


if __name__ == "__main__":
    pack = "./Anime Character_cleaned.csv"
    rl_model_path = f"ppo_divinator_{pack[2:-4]}"
    game = Divinator(pack, rl_model_path=None, use_embeddings=True, debug_mode=True)
    mode = input("Choose mode: (1) Classic Akinator, (2) Reverse Akinator : ").strip()
    if mode == '1':
        game.run()
    elif mode == '2':
        game.run_reverse_mode()
    else:
        print("Invalid input. Quitting game.")
