from flask import Flask, request, jsonify
from divinatorRL import Divinator # Assuming your Divinator class is in divinatorRL.py
import numpy as np
import os
from flask_cors import CORS # Import CORS


app = Flask(__name__)
CORS(app) # Enable CORS for all origins, or specify origins

# Global variables for single-user state management
# These must be declared global in functions where they are MODIFIED.
IP = "192.168.1.169"
pack = None
mode = None
agent = None
chosen_character = None # Used for reverse mode
trait = None # Stores the current trait asked in classic mode

@app.route("/configure", methods=["POST"])
def start():
    # Declare globals to MODIFY them within this function
    global pack, mode, agent, chosen_character 
    data = request.json
    pack = data.get("pack")
    mode = data.get("mode")
    available_packs = {"disney":"./Disney Character_cleaned.csv",
                       "anime":"./Anime Character_cleaned.csv",
                       "comic":"./Comic Book Character_cleaned.csv",
                       "harry_potter":"./Harry Potter Character_cleaned.csv",
                       "star_wars":"./Star Wars Character_cleaned.csv",
                       "video_game":"./Video Game Character_cleaned_more.csv"
                       }
    
    pack = available_packs[pack]
    
    if not pack or mode not in ['classic', 'reverse']:
        return jsonify({"error": "Missing or invalid 'pack' or 'mode'"}), 400

    # Construct full path for the CSV file
    # Assuming 'pack' comes as "Anime Character_cleaned.csv"
    pack_full_path = os.path.join(os.getcwd(), pack) 
    if not os.path.isfile(pack_full_path):
        return jsonify({"error": f"CSV pack '{pack_full_path}' not found."}), 404

    # Determine the RL model path (ensure it ends with .zip for loading)
    # Extract base name (e.g., "Anime Character_cleaned")
    pack_base_name = os.path.basename(pack_full_path).replace('.csv', '')
    rl_model_full_path = f"ppo_divinator_{pack_base_name}.zip"
    
    model_to_load = None
    if os.path.isfile(rl_model_full_path):
        model_to_load = rl_model_full_path
    
    try:
        # Instantiate the Divinator agent
        agent = Divinator(pack_full_path, rl_model_path=None, use_embeddings=True, debug_mode=True)
    except Exception as e:
        # Catch potential errors during Divinator initialization (e.g., missing model files for PPO)
        return jsonify({"error": f"Failed to initialize Divinator: {str(e)}"}), 500

    if mode == 'reverse':
        # Select a character for reverse mode and store its details
        chosen_character = agent.original_df.sample(1).iloc[0].to_dict() # Store as dict for easier access
        if agent.debug_mode:
            print(f"[DEBUG] picked {chosen_character['name']}")
    elif mode == 'classic':
        # If switching from reverse to classic, clear the chosen_character
        chosen_character = None 
    message = f"{mode} mode started with {pack}. Agent initialized."
    print(message)
    return jsonify({"message": message})

@app.route("/question", methods=["GET"])
def get_question():
    # Declare global to MODIFY the `trait` variable
    global trait 

    # Check if the agent is initialized and in classic mode
    if agent is None or mode != "classic":
        return jsonify({"error": "Classic mode not initialized or not in classic mode. Call /configure first."}), 400
    
    # Get the next question trait from the agent
    next_trait = agent.select_next_question()
    
    # Get current best guess and confidence
    top_idx = np.argmax(agent.probabilities)
    guess = agent.df.iloc[top_idx]['name']
    confidence = agent.probabilities[top_idx]
    
    if agent.debug_mode:
        print(f"[DEBUG] Current best guess: {guess} with {confidence:.0%} confidence.")
        
    # Determine if the game should end (either no more questions or high confidence)
    if not next_trait or confidence > 0.9: # Using 0.9 as a threshold for game end
        trait = None # Clear the current question trait if the game is over
        return jsonify({"game_over": True, "guess": guess, "confidence": f"{confidence:.0%}"})
    
    # If the game is not over, store the trait for the next answer and return the question
    trait = next_trait 
    to_return = trait
    if 'is' in trait: to_return = to_return.replace('is ', '')
    return jsonify({"question": f"Is the character {to_return}?", "current_guess": guess, "current_confidence": f"{confidence:.0%}"})

@app.route("/answer", methods=["POST"]) # Renamed from /question POST for clarity
def submit_answer():
    # Declare globals to USE and MODIFY them
    global trait, agent 
    
    # Check if the agent is initialized and in classic mode, and if there's a question pending
    if agent is None or mode != "classic":
        return jsonify({"error": "Classic mode not initialized or not in classic mode."}), 400
    
    if trait is None:
        return jsonify({"error": "No question was asked. Call GET /question first to get a question."}), 400

    data = request.json
    answer = data.get('answer')
    if answer not in ['yes', 'no', 'maybe']:
        return jsonify({"error": "Invalid answer. Must be 'yes', 'no', or 'maybe'."}), 400

    # Update agent's state based on the answer
    agent.answer_log.append((trait, answer))
    agent.asked_traits.append(trait)
    agent.update_probabilities(trait, answer)
    agent.prune_characters()
    
    # Clear the global trait after it has been answered
    trait = None 

    # Get current best guess and confidence after updating probabilities
    top_idx = np.argmax(agent.probabilities)
    guess = agent.df.iloc[top_idx]['name']
    confidence = agent.probabilities[top_idx]
    
    if agent.debug_mode:
        print(f"[DEBUG] Probabilities updated. Current best guess: {guess} with {confidence:.0%} confidence.")
    
    # Respond to the client; they should then call GET /question again to continue or end the game
    return jsonify({"message": "Answer processed. Call GET /question for next step.", "current_guess": guess, "current_confidence": f"{confidence:.0%}"})

@app.route("/learn", methods=["POST"])
def learn():
    # Declare global to USE the agent
    global agent 
    if agent is None:
        return jsonify({"error": "Agent not initialized."}), 400

    data = request.json
    correct_name = data.get('entry')
    if not correct_name:
        return jsonify({"error": "Missing 'entry' (correct character name)."}), 400

    # Save corrections to the Divinator's knowledge base (which updates the CSV file)
    agent.save_corrections(correct_name)
    return jsonify({"message": f"Knowledge base updated with information for '{correct_name}'!"})

@app.route("/identify", methods=["POST"])
def identify_trait_or_guess():
    # Declare globals to USE them
    global agent, chosen_character 
    
    # Check if agent and chosen_character are initialized and in reverse mode
    if agent is None or mode != "reverse" or chosen_character is None:
        return jsonify({"error": "Reverse mode not initialized or character not chosen. Call /configure first."}), 400

    data = request.json
    query = data.get("query")
    if not query:
        return jsonify({"error": "Missing 'query' for question or guess."}), 400
    
    # Handle the 'guess' command from the user in reverse mode
    if query.strip().lower() == 'guess':
        user_guess = data.get("user_guess")
        if not user_guess:
            return jsonify({"error": "Please provide 'user_guess' when guessing."}), 400
        
        if user_guess.lower() == chosen_character['name'].lower():
            return jsonify({"response": "Correct! You guessed it!", "game_over": True})
        else:
            return jsonify({"response": f"Nope! It was {chosen_character['name']}.", "game_over": True})

    # If it's not a guess, it's a question about a trait
    trait_identified, score = agent.identify_trait_from_question(query)
    response_text = ""
    if trait_identified and score > 0.5 :
        # Get the value for the identified trait from the chosen character's data
        value = chosen_character.get(trait_identified)
        if value is not None:
            if value >= 0.7:
                response_text = "Yes."
            elif value <= 0.3:
                response_text = "No."
            else:
                response_text = "Maybe."

            if agent.debug_mode:
                print(f"[DEBUG] Matched trait: {trait_identified}")
                if score is not None:
                    print(f"[DEBUG] Embedding similarity: {score:.2f}")
                print(f"[DEBUG] Trait value for character: {value:.2f}")
                print(f"[DEBUG] Responded with: {response_text}")
        else:
            # This case means the trait was identified but the chosen character doesn't have data for it
            response_text = f"I couldn't find information about '{trait_identified}' for the chosen character. Try rephrasing."
    else:
        # No trait could be identified from the query
        response_text = "I couldn't figure out what you're asking. Try rephrasing."
        if agent.debug_mode:
            print(f"[DEBUG] No matching trait found for question: \"{query}\"")
            
    return jsonify({"response": response_text})

if __name__ == "__main__":
    app.run(debug=True,host=IP) # Run in debug mode for development (restarts on code changes)