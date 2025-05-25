import pandas as pd
import math
import random  # Added for random selection

ANSWER_PROB_MAP = {
    "yes": 0.95,
    "probably": 0.75,
    "maybe": 0.5,
    "probably not": 0.25,
    "no": 0.05
}

def calculate_entropy(probabilities):
    return -sum(p * math.log2(p) for p in probabilities.values() if p > 0)

def load_characters(csv_path):
    df = pd.read_csv(csv_path)
    df.rename(columns={'name':'Character'}, inplace=True)
    df = df.drop_duplicates(subset='Character', keep='first')
    df.set_index('Character', inplace=True)
    return df.to_dict('index')

characters = load_characters('./all_characters_combined.csv')

def initialize_probabilities(characters):
    num_chars = len(characters)
    return {char: 1/num_chars for char in characters}

def update_probabilities(current_probs, trait, answer, characters):
    new_probs = {}
    total = 0.0
    answer_prob = ANSWER_PROB_MAP[answer]
    
    for char, prob in current_probs.items():
        has_trait = characters[char].get(trait, 0)
        likelihood = answer_prob if has_trait else (1 - answer_prob)
        new_probs[char] = prob * likelihood
        total += new_probs[char]
    
    return {char: prob/total for char, prob in new_probs.items()}

def select_best_question(probabilities, characters, asked=[]):
    traits = list(next(iter(characters.values())).keys())
    
    # Random selection for first question
    if not asked:
        return random.choice(traits) if traits else None
    
    # Entropy-based selection for subsequent questions
    min_entropy = float('inf')
    best_trait = None
    
    for trait in traits:
        if trait in asked:
            continue
            
        p_yes = sum(
            prob * characters[char].get(trait, 0)
            for char, prob in probabilities.items()
        )
        entropy_yes = calculate_entropy(
            update_probabilities(probabilities, trait, "yes", characters)
        )
        entropy_no = calculate_entropy(
            update_probabilities(probabilities, trait, "no", characters)
        )
        expected_entropy = p_yes * entropy_yes + (1 - p_yes) * entropy_no
        
        if expected_entropy < min_entropy:
            min_entropy = expected_entropy
            best_trait = trait
    
    return best_trait

def get_valid_answer(question):
    valid_answers = ["yes", "no", "probably", "probably not", "maybe"]
    prompt = f"Is your character {question}? (yes/probably/maybe/probably not/no): "
    
    while True:
        answer = input(prompt).lower().strip()
        if answer in valid_answers:
            return answer
        print("Please choose: yes/probably/maybe/probably not/no")

def play_game(characters):
    probabilities = initialize_probabilities(characters)
    asked = []
    
    for _ in range(100):
        max_prob = max(probabilities.values())
        if max_prob > 0.95:
            break
            
        trait = select_best_question(probabilities, characters, asked)
        if not trait:
            break
            
        question = trait.replace('_', ' ').replace('is ', ' ').strip()
        answer = get_valid_answer(question)
        
        probabilities = update_probabilities(probabilities, trait, answer, characters)
        asked.append(trait)
        
        sorted_probs = sorted(probabilities.items(), key=lambda x: -x[1])
        print("\nTop possibilities:")
        for char, prob in sorted_probs[:3]:
            print(f"- {char}: {prob:.1%}")

    sorted_probs = sorted(probabilities.items(), key=lambda x: -x[1])
    print("\nFinal possibilities:")
    for char, prob in sorted_probs[:3]:
        print(f"- {char}: {prob:.1%}")

play_game(characters)