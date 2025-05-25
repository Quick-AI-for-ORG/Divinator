import pandas as pd
import numpy as np
import math
import random

# Configuration
ANSWER_PROB_MAP = {
    "yes": 0.95,
    "probably": 0.75,
    "maybe": 0.5,
    "probably not": 0.25,
    "no": 0.05
}
PRUNE_THRESHOLD = 1e-5
MAX_QUESTIONS = 25
CONFIDENCE_THRESHOLD = 0.95
DIVERGENCE_THRESHOLD = 0.3
QUESTION_HISTORY_WEIGHT = 0.7
RARE_TRAIT_PREVALENCE = 0.1

# Load and preprocess data
def load_data(csv_path):
    """Load and vectorize character data"""
    df = pd.read_csv(csv_path)
    df.rename(columns={'name': 'Character'}, inplace=True)
    df = df.drop_duplicates(subset='Character', keep='first')
    
    # Convert to matrix format
    char_df = pd.get_dummies(df.drop('Character', axis=1)).astype(np.float32)
    char_matrix = char_df.values
    char_names = df['Character'].values
    trait_names = char_df.columns.tolist()
    
    return char_matrix, char_names, trait_names

# Load dataset
char_matrix, char_names, trait_names = load_data('./all_characters_combined.csv')

# Probability functions
def initialize_probabilities():
    return np.full(len(char_names), 1/len(char_names), dtype=np.float32)

def update_probabilities(probs, trait_idx, answer, active_indices):
    """Update probabilities using active indices"""
    answer_prob = ANSWER_PROB_MAP[answer]
    trait_col = char_matrix[active_indices, trait_idx]
    likelihood = np.where(trait_col, answer_prob, 1 - answer_prob)
    new_probs = probs * likelihood
    return new_probs / new_probs.sum()

def prune_candidates(probs, names, active_indices):
    """Prune candidates and update active indices"""
    mask = probs > PRUNE_THRESHOLD
    new_indices = active_indices[mask]
    return probs[mask], names[mask], new_indices

# Question selection utilities
def calculate_entropies(probabilities, trait_idx, active_indices):
    """Calculate entropy for a trait using active indices"""
    p_yes = np.dot(probabilities, char_matrix[active_indices, trait_idx])
    p_no = 1 - p_yes
    eps = 1e-12
    entropy_yes = -p_yes * math.log2(p_yes + eps) if p_yes > 0 else 0
    entropy_no = -p_no * math.log2(p_no + eps) if p_no > 0 else 0
    return entropy_yes + entropy_no

def get_trait_similarity(trait_idx, asked_trait_indices):
    """Calculate similarity to previous questions using Jaccard index"""
    if not asked_trait_indices:
        return 0
    
    current_trait = set(np.where(char_matrix[:, trait_idx] > 0)[0])
    similarities = []
    
    for asked_idx in asked_trait_indices:
        asked_trait = set(np.where(char_matrix[:, asked_idx] > 0)[0])
        intersection = len(current_trait & asked_trait)
        union = len(current_trait | asked_trait)
        similarities.append(intersection / union if union else 0)
        
    return np.mean(similarities)

def select_question(probabilities, asked_traits, active_indices):
    """Select question with active indices tracking and divergence"""
    valid_traits = [i for i, t in enumerate(trait_names) if t not in asked_traits]
    max_prob = np.max(probabilities)
    
    if not valid_traits:
        return None
    
    # Get base entropy scores
    entropies = []
    for trait_idx in valid_traits:
        try:
            entropy = calculate_entropies(probabilities, trait_idx, active_indices)
            entropies.append(entropy)
        except:
            entropies.append(np.nan)
    
    entropies = np.array(entropies)
    
    # Divergent questioning strategy
    if max_prob < DIVERGENCE_THRESHOLD and len(asked_traits) > 3:
        # Try rare traits first
        rare_traits = []
        for trait_idx in valid_traits:
            prevalence = np.mean(char_matrix[active_indices, trait_idx])
            if prevalence < RARE_TRAIT_PREVALENCE and prevalence > 0:
                rare_traits.append(trait_idx)
        
        if rare_traits:
            rare_entropies = [entropies[valid_traits.index(t)] for t in rare_traits]
            return rare_traits[np.nanargmin(rare_entropies)]
        
        # Novelty scoring fallback
        asked_indices = [trait_names.index(t) for t in asked_traits]
        novelty_scores = [
            1 - get_trait_similarity(t, asked_indices)
            for t in valid_traits
        ]
        
        combined_scores = (
            (1 - QUESTION_HISTORY_WEIGHT) * (entropies / np.nanmax(entropies)) + 
            QUESTION_HISTORY_WEIGHT * novelty_scores
        )
        
        best_idx = np.nanargmin(combined_scores)
        return valid_traits[best_idx]
    
    # Normal entropy-based selection
    if np.all(np.isnan(entropies)):
        return random.choice(valid_traits)
    
    return valid_traits[np.nanargmin(entropies)]

# User interaction
def get_valid_answer(question):
    prompt = f"Is your character {question}? (yes/probably/maybe/probably not/no): "
    while True:
        answer = input(prompt).lower().strip()
        if answer in ANSWER_PROB_MAP:
            return answer
        print("Invalid answer. Please choose: yes/probably/maybe/probably not/no")

# Game engine
def play_game():
    probs = initialize_probabilities()
    current_names = char_names.copy()
    active_indices = np.arange(len(char_names))
    asked_traits = []
    question_count = 0
    
    while question_count < MAX_QUESTIONS:
        # Prune candidates and update active indices
        probs, current_names, active_indices = prune_candidates(probs, current_names, active_indices)
        
        if len(current_names) == 0:
            print("No candidates remaining!")
            return
        if len(current_names) == 1:
            print(f"\nFinal answer: {current_names[0]}")
            return
        
        # Check confidence
        max_prob = np.max(probs)
        if max_prob >= CONFIDENCE_THRESHOLD:
            break
            
        # Select question
        trait_idx = select_question(probs, asked_traits, active_indices)
        if trait_idx is None:
            break
            
        trait_name = trait_names[trait_idx]
        question = trait_name.replace('_', ' ').replace('is ', '')
        answer = get_valid_answer(question)
        asked_traits.append(trait_name)
        
        # Update probabilities
        probs = update_probabilities(probs, trait_idx, answer, active_indices)
        question_count += 1
        
        # Show progress
        sort_idx = np.argsort(-probs)[:3]
        print("\nCurrent top candidates:")
        for idx in sort_idx:
            print(f"- {current_names[idx]}: {probs[idx]:.1%}")
    
    # Final results
    sort_idx = np.argsort(-probs)[:5]
    print("\nFinal prediction:")
    for idx in sort_idx:
        print(f"{current_names[idx]}: {probs[idx]:.1%}")

# Start the game
if __name__ == "__main__":
    play_game()