import pandas as pd
import numpy as np
import re
from collections import defaultdict

class AkinatorEnhanced:
    def __init__(self, csv_path, random_chance=0.25):
        
        self.csv_path = csv_path
        self.df = pd.read_csv(csv_path)
        self.original_df = self.df.copy()
        self.traits = self.df.columns.drop('name').tolist()
        self.probabilities = np.full(len(self.df), 1/len(self.df))
        self.asked_traits = []
        self.answer_log = []
        self.update_strength = 0.3
        self.random_chance = random_chance
        
        # Initialize trait categories
        self.trait_matrix = self.df[self.traits].values.astype(np.float32)
        self.trait_categories = self._create_category_mapping()
        self.excluded_categories = set()

    def _create_category_mapping(self):
        """Group traits by their conceptual category using naming patterns"""
        category_map = defaultdict(list)
        for trait in self.traits:
            # Split traits with pattern: "category_specific" or "category specific"
            parts = re.split(r'[ _]', trait)
            if len(parts) > 1:
                category = ' '.join(parts[:-1])
                category_map[category].append(trait)
            else:
                category_map[trait].append(trait)  # Treat single-word traits as their own category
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
        """Get traits not asked and not in excluded categories"""
        available = []
        for trait in self.traits:
            if trait in self.asked_traits:
                continue
            # Check category exclusion
            category = next((c for c in self.trait_categories if trait in self.trait_categories[c]), None)
            if category and category in self.excluded_categories:
                continue
            available.append(trait)
        return available

    def select_next_question(self):
        """Select question with entropy or random choice"""
        available_traits = self._get_available_traits()
        if not available_traits:
            return None

        # Random question chance
        if np.random.rand() < self.random_chance:
            return np.random.choice(available_traits)

        # Calculate information gain
        trait_indices = [self.traits.index(t) for t in available_traits]
        yes_probs = self.trait_matrix[:, trait_indices].T @ self.probabilities
        no_probs = 1 - yes_probs
        with np.errstate(divide='ignore', invalid='ignore'):
            entropy = -yes_probs * np.log2(yes_probs + 1e-10) - no_probs * np.log2(no_probs + 1e-10)
        
        return available_traits[np.nanargmax(entropy)]

    def update_probabilities(self, trait, answer):
        """Update probabilities with answer handling"""
        trait_idx = self.traits.index(trait)
        trait_values = self.trait_matrix[:, trait_idx]
        
        if answer == 'yes':
            likelihood = trait_values
        elif answer == 'no':
            likelihood = 1 - trait_values
        else:  # maybe
            likelihood = 0.7 * trait_values + 0.3 * (1 - trait_values)
            
        self.probabilities *= likelihood
        self.normalize_probabilities()
        
        # Add to excluded categories
        category = next((c for c in self.trait_categories if trait in self.trait_categories[c]), None)
        if category:
            self.excluded_categories.add(category)

    def save_corrections(self, correct_name):
        """Update CSV with user corrections or add a new character if not found"""
        correct_idx = self.original_df.index[self.original_df['name'] == correct_name].tolist()

        if not correct_idx:
            print(f"Character '{correct_name}' not found. Adding new character to database...")

            # Create a dictionary for the new character
            new_character = {'name': correct_name}
            answered_traits = dict(self.answer_log)
            print(answered_traits)
            for trait in self.traits:
                if trait in answered_traits:
                    answer = answered_traits[trait]
                    if answer == 'yes':
                        new_val = 0.9
                    elif answer == 'no':
                        new_val = 0.1
                    else:  # maybe
                        new_val = 0.5 + self.update_strength / 3
                else:
                    new_val = 0.5  # default for unanswered traits
                new_character[trait] = round(new_val, 3)

            # Append the new character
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
        """Main game loop"""
        while True:
            trait = self.select_next_question()
            if not trait or self.probabilities.max() > 0.9:
                break
                
            # Get user answer
            answer = input(f"Does the character have {trait}? (yes/no/maybe): ").lower()
            while answer not in ['yes', 'no', 'maybe']:
                answer = input("Please answer 'yes', 'no', or 'maybe': ").lower()
            
            self.answer_log.append((trait, answer))
            self.asked_traits.append(trait)
            
            # Update probabilities and exclusions
            self.update_probabilities(trait, answer)
            self.prune_characters()

        # Final guess
            top_idx = np.argmax(self.probabilities)
            guess = self.df.iloc[top_idx]['name']
            confidence = self.probabilities[top_idx]
            print(f"I'm {confidence:.0%} sure it's {guess}.")
            
        # Verify and update
        if input(f"I'm {confidence:.0%} sure it's {guess}. Correct? (y/n): ").lower() != 'y':
            correct_name = input("Who should it have been? ")
            self.save_corrections(correct_name)
        else:
            self.save_corrections(guess)
            print("Great! Thanks for playing!")

if __name__ == "__main__":
    game = AkinatorEnhanced('./Video Game Character_cleaned.csv')
    game.run()