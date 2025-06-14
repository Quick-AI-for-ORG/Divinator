/**
 * Game logic for Divinator
 */
class DivinatorGame {
  constructor(api) {
    this.api = api;
    this.gameMode = null;
    this.category = null;
    this.history = [];
    this.currentQuestion = null;
    this.currentTrait = null;
    this.guesses = [];
    this.questionCount = 0;
    this.finalGuess = null;
    this.finalConfidence = 0;
    this.reverseConversation = [];
    this.onStateChange = null;
  }

  /**
   * Set callback for state changes
   * @param {Function} callback - Function to call when game state changes
   */
  setStateChangeCallback(callback) {
    this.onStateChange = callback;
  }

  /**
   * Start a new game
   * @param {string} category - The category of characters
   * @param {string} mode - The game mode (classic or reverse)
   */
  async startGame(category, mode) {
    try {
      this.category = category;
      this.gameMode = mode;
      this.history = [];
      this.guesses = [];
      this.questionCount = 0;
      this.reverseConversation = [];

      const gameData = await this.api.initGame(category, mode);

      if (this.gameMode === "classic") {
        await this.getNextQuestion();
      }

      this._notifyStateChange();
      return gameData;
    } catch (error) {
      console.error("Error starting game:", error);
      throw error;
    }
  }

  /**
   * Get the next question in classic mode
   */
  async getNextQuestion() {
    try {
      const questionData = await this.api.getNextQuestion();
      this.currentQuestion = questionData.question;
      this.currentTrait = questionData.trait;
      this.guesses = questionData.top_guesses || [];
      this._notifyStateChange();
      return questionData;
    } catch (error) {
      console.error("Error getting next question:", error);
      throw error;
    }
  }

  /**
   * Submit an answer to the current question
   * @param {string} answer - The answer (yes/no/maybe)
   */
  async submitAnswer(answer) {
    try {
      this.history.push({
        question: this.currentQuestion,
        trait: this.currentTrait,
        answer: answer,
      });

      this.questionCount++;

      const resultData = await this.api.submitAnswer(this.currentTrait, answer);

      if (resultData.final_guess) {
        this.finalGuess = resultData.final_guess;
        this.finalConfidence = resultData.confidence;
        this._notifyStateChange("final_guess");
        return resultData;
      }

      // Check if we have high confidence guess - don't get next question
      if (resultData.current_guess && resultData.confidence >= 0.9) {
        this.guesses = [
          {
            name: resultData.current_guess,
            confidence: resultData.confidence,
          },
        ];
        this._notifyStateChange("high_confidence");
        return resultData;
      }

      await this.getNextQuestion();
      return resultData;
    } catch (error) {
      console.error("Error submitting answer:", error);
      throw error;
    }
  }

  /**
   * Ask a question in reverse mode
   * @param {string} question - The question text
   */
  async askQuestion(question) {
    try {
      const answerData = await this.api.askQuestion(question);

      this.reverseConversation.push({
        question: question,
        answer: answerData.answer,
        trait: answerData.trait || null,
      });

      this._notifyStateChange();
      return answerData;
    } catch (error) {
      console.error("Error asking question:", error);
      throw error;
    }
  }

  /**
   * Make a guess in reverse mode
   * @param {string} characterName - The guessed character name
   */
  async makeGuess(characterName) {
    try {
      const resultData = await this.api.makeGuess(characterName);

      this.reverseConversation.push({
        isGuess: true,
        guess: characterName,
        correct: resultData.correct,
        actualCharacter: resultData.actual_character,
      });

      this._notifyStateChange();
      return resultData;
    } catch (error) {
      console.error("Error making guess:", error);
      throw error;
    }
  }

  /**
   * Provide feedback on the final guess
   * @param {boolean} isCorrect - Whether the guess was correct
   * @param {string} correctCharacter - The correct character name if the guess was wrong
   */
  async provideFeedback(isCorrect, correctCharacter = null) {
    try {
      const feedbackData = await this.api.provideFeedback(
        isCorrect,
        correctCharacter
      );
      this._notifyStateChange("feedback_submitted");
      return feedbackData;
    } catch (error) {
      console.error("Error providing feedback:", error);
      throw error;
    }
  }

  /**
   * Get game progress as a percentage
   * @returns {number} - Progress percentage (0-100)
   */
  getProgress() {
    // In a real implementation, this could be based on confidence or question count
    if (this.finalGuess) {
      return 100;
    }

    // Cap at 95% until final guess
    const baseProgress = Math.min(this.questionCount * 10, 95);
    return baseProgress;
  }

  /**
   * Notify state change callback if set
   * @param {string} event - Optional event type
   * @private
   */
  _notifyStateChange(event = "update") {
    if (typeof this.onStateChange === "function") {
      this.onStateChange(this, event);
    }
  }
}

// Create a global instance
const divinatorGame = new DivinatorGame(divinatorAPI);
