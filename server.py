from flask import Flask, request, jsonify, send_from_directory
import os
import uuid
import logging
from divinatorv4 import Divinator

app = Flask(__name__, static_folder='web')
logging.basicConfig(level=logging.INFO)

# Store active game sessions
game_sessions = {}

# Map of category names to CSV files
CATEGORY_FILES = {
    'video-game': 'Video Game Character_cleaned.csv',
    'disney': 'Disney Character_cleaned.csv',
    'star-wars': 'Star Wars Character_cleaned.csv',
    'harry-potter': 'Harry Potter Character_cleaned.csv',
    'comic': 'Comic Book Character_cleaned.csv',
    'anime': 'Anime Character_cleaned.csv'
}

@app.route('/')
def index():
    return send_from_directory('web', 'index.html')

@app.route('/<path:path>')
def static_files(path):
    return send_from_directory('web', path)

@app.route('/api/categories', methods=['GET'])
def get_categories():
    categories = [
        {'id': 'video-game', 'name': 'Video Game'},
        {'id': 'disney', 'name': 'Disney'},
        {'id': 'star-wars', 'name': 'Star Wars'},
        {'id': 'harry-potter', 'name': 'Harry Potter'},
        {'id': 'comic', 'name': 'Comic Books'},
        {'id': 'anime', 'name': 'Anime'}
    ]
    return jsonify(categories)

@app.route('/api/init', methods=['POST'])
def init_game():
    data = request.json
    category = data.get('category')
    mode = data.get('mode')
    
    if not category or not mode:
        return jsonify({'error': 'Missing category or mode'}), 400
    
    if category not in CATEGORY_FILES:
        return jsonify({'error': 'Invalid category'}), 400
    
    if mode not in ['classic', 'reverse']:
        return jsonify({'error': 'Invalid mode'}), 400
    
    try:
        csv_path = CATEGORY_FILES[category]
        game_id = str(uuid.uuid4())
        
        # Initialize Divinator instance
        game_sessions[game_id] = {
            'divinator': Divinator(csv_path, use_embeddings=True),
            'mode': mode,
            'category': category,
            'chosen_character': None
        }
        
        # For reverse mode, pick a character
        if mode == 'reverse':
            game_sessions[game_id]['chosen_character'] = game_sessions[game_id]['divinator'].original_df.sample(1).iloc[0]
        
        return jsonify({'game_id': game_id, 'status': 'initialized'})
    
    except Exception as e:
        logging.error(f"Error initializing game: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/question/<game_id>', methods=['GET'])
def get_question(game_id):
    if game_id not in game_sessions:
        return jsonify({'error': 'Invalid game ID'}), 404
    
    game = game_sessions[game_id]
    if game['mode'] != 'classic':
        return jsonify({'error': 'Not in classic mode'}), 400
    
    try:
        divinator = game['divinator']
        trait = divinator.select_next_question()
        
        if trait is None:
            # No more questions, provide final guess
            top_idx = divinator.probabilities.argmax()
            guess = divinator.df.iloc[top_idx]['name']
            confidence = float(divinator.probabilities[top_idx])
            
            return jsonify({
                'final_guess': guess,
                'confidence': confidence
            })
        
        question = f"Does the character have {trait.replace('_', ' ')}?"
        
        # Get top guesses
        top_indices = divinator.probabilities.argsort()[-3:][::-1]
        top_guesses = []
        
        for idx in top_indices:
            if divinator.probabilities[idx] > 0.01:  # Only include meaningful guesses
                top_guesses.append({
                    'name': divinator.df.iloc[idx]['name'],
                    'confidence': float(divinator.probabilities[idx])
                })
        
        return jsonify({
            'question': question,
            'trait': trait,
            'top_guesses': top_guesses
        })
    
    except Exception as e:
        logging.error(f"Error getting question: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/answer/<game_id>', methods=['POST'])
def submit_answer(game_id):
    if game_id not in game_sessions:
        return jsonify({'error': 'Invalid game ID'}), 404
    
    game = game_sessions[game_id]
    if game['mode'] != 'classic':
        return jsonify({'error': 'Not in classic mode'}), 400
    
    data = request.json
    trait = data.get('trait')
    answer = data.get('answer')
    
    if not trait or not answer:
        return jsonify({'error': 'Missing trait or answer'}), 400
    
    if answer not in ['yes', 'no', 'maybe']:
        return jsonify({'error': 'Invalid answer'}), 400
    
    try:
        divinator = game['divinator']
        divinator.asked_traits.append(trait)
        divinator.answer_log.append((trait, answer))
        divinator.update_probabilities(trait, answer)
        divinator.prune_characters()
        
        # Check if we have a confident guess
        top_idx = divinator.probabilities.argmax()
        confidence = float(divinator.probabilities[top_idx])
        
        if confidence > 0.9 or len(divinator.asked_traits) >= 20:
            guess = divinator.df.iloc[top_idx]['name']
            return jsonify({
                'final_guess': guess,
                'confidence': confidence
            })
        
        return jsonify({'status': 'answer_recorded'})
    
    except Exception as e:
        logging.error(f"Error submitting answer: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/ask/<game_id>', methods=['POST'])
def ask_question(game_id):
    if game_id not in game_sessions:
        return jsonify({'error': 'Invalid game ID'}), 404
    
    game = game_sessions[game_id]
    if game['mode'] != 'reverse':
        return jsonify({'error': 'Not in reverse mode'}), 400
    
    data = request.json
    question = data.get('question')
    
    if not question:
        return jsonify({'error': 'Missing question'}), 400
    
    try:
        divinator = game['divinator']
        chosen_character = game['chosen_character']
        
        # Identify trait from question
        trait, score = divinator.identify_trait_from_question(question)
        
        if trait:
            value = chosen_character[trait]
            if value >= 0.7:
                response = "Yes."
            elif value <= 0.3:
                response = "No."
            else:
                response = "Maybe."
                
            return jsonify({
                'answer': response,
                'trait': trait,
                'confidence': float(score) if score else None
            })
        else:
            return jsonify({
                'answer': "🤔 I couldn't figure out what you're asking. Try rephrasing."
            })
    
    except Exception as e:
        logging.error(f"Error processing question: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/guess/<game_id>', methods=['POST'])
def make_guess(game_id):
    if game_id not in game_sessions:
        return jsonify({'error': 'Invalid game ID'}), 404
    
    game = game_sessions[game_id]
    if game['mode'] != 'reverse':
        return jsonify({'error': 'Not in reverse mode'}), 400
    
    data = request.json
    character = data.get('character')
    
    if not character:
        return jsonify({'error': 'Missing character guess'}), 400
    
    try:
        chosen_character = game['chosen_character']
        actual_character_name = chosen_character['name']
        
        is_correct = character.lower() == actual_character_name.lower()
        
        return jsonify({
            'correct': is_correct,
            'actual_character': actual_character_name if not is_correct else None
        })
    
    except Exception as e:
        logging.error(f"Error processing guess: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/feedback/<game_id>', methods=['POST'])
def provide_feedback(game_id):
    if game_id not in game_sessions:
        return jsonify({'error': 'Invalid game ID'}), 404
    
    data = request.json
    is_correct = data.get('correct')
    correct_character = data.get('character')
    
    if is_correct is None:
        return jsonify({'error': 'Missing correct flag'}), 400
    
    try:
        game = game_sessions[game_id]
        divinator = game['divinator']
        
        if game['mode'] == 'classic':
            if is_correct:
                top_idx = divinator.probabilities.argmax()
                character_name = divinator.df.iloc[top_idx]['name']
                divinator.save_corrections(character_name)
            else:
                if not correct_character:
                    return jsonify({'error': 'Missing correct character name'}), 400
                divinator.save_corrections(correct_character)
        
        # Clean up the session
        del game_sessions[game_id]
        
        return jsonify({'status': 'feedback_recorded'})
    
    except Exception as e:
        logging.error(f"Error recording feedback: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
