/**
 * API service for communicating with the Divinator backend
 */
class DivinatorAPI {
  constructor() {
    this.baseUrl = "/api";
    this.gameId = null;
    this.currentCategory = null;
  }

  /**
   * Initialize a game session
   * @param {string} category - The category of characters
   * @param {string} mode - The game mode (classic or reverse)
   * @returns {Promise<Object>} - Game session data
   */
  async initGame(category, mode) {
    try {
      const response = await fetch(`${this.baseUrl}/init`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          category: category,
          mode: mode,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to initialize game");
      }

      const data = await response.json();
      this.gameId = data.game_id;
      this.currentCategory = category;
      return data;
    } catch (error) {
      console.error("Error initializing game:", error);
      throw error;
    }
  }

  /**
   * Get next question in classic mode
   * @returns {Promise<Object>} - Question data
   */
  async getNextQuestion() {
    if (!this.gameId) {
      throw new Error("Game not initialized");
    }

    try {
      const response = await fetch(`${this.baseUrl}/question/${this.gameId}`);

      if (!response.ok) {
        throw new Error("Failed to get question");
      }

      return await response.json();
    } catch (error) {
      console.error("Error getting question:", error);
      throw error;
    }
  }

  /**
   * Submit an answer to a question in classic mode
   * @param {string} trait - The trait being asked about
   * @param {string} answer - The answer (yes/no/maybe)
   * @returns {Promise<Object>} - Updated game state
   */
  async submitAnswer(trait, answer) {
    if (!this.gameId) {
      throw new Error("Game not initialized");
    }

    try {
      const response = await fetch(`${this.baseUrl}/answer/${this.gameId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          trait: trait,
          answer: answer,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit answer");
      }

      return await response.json();
    } catch (error) {
      console.error("Error submitting answer:", error);
      throw error;
    }
  }

  /**
   * Ask a question in reverse mode
   * @param {string} question - The question text
   * @returns {Promise<Object>} - Answer data
   */
  async askQuestion(question) {
    if (!this.gameId) {
      throw new Error("Game not initialized");
    }

    try {
      const response = await fetch(`${this.baseUrl}/ask/${this.gameId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: question,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to ask question");
      }

      return await response.json();
    } catch (error) {
      console.error("Error asking question:", error);
      throw error;
    }
  }

  /**
   * Make a guess in reverse mode
   * @param {string} characterName - The guessed character name
   * @returns {Promise<Object>} - Result data
   */
  async makeGuess(characterName) {
    if (!this.gameId) {
      throw new Error("Game not initialized");
    }

    try {
      const response = await fetch(`${this.baseUrl}/guess/${this.gameId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          character: characterName,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit guess");
      }

      return await response.json();
    } catch (error) {
      console.error("Error making guess:", error);
      throw error;
    }
  }

  /**
   * Provide feedback on the final guess
   * @param {boolean} isCorrect - Whether the guess was correct
   * @param {string} correctCharacter - The correct character name if the guess was wrong
   * @returns {Promise<Object>} - Confirmation data
   */
  async provideFeedback(isCorrect, correctCharacter = null) {
    if (!this.gameId) {
      throw new Error("Game not initialized");
    }

    try {
      const response = await fetch(`${this.baseUrl}/feedback/${this.gameId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          correct: isCorrect,
          character: correctCharacter,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit feedback");
      }

      return await response.json();
    } catch (error) {
      console.error("Error providing feedback:", error);
      throw error;
    }
  }

  /**
   * Get available categories
   * @returns {Promise<Array>} - List of available categories
   */
  async getCategories() {
    try {
      const response = await fetch(`${this.baseUrl}/categories`);

      if (!response.ok) {
        throw new Error("Failed to get categories");
      }

      return await response.json();
    } catch (error) {
      console.error("Error getting categories:", error);
      throw error;
    }
  }
}

// Create a global instance
const divinatorAPI = new DivinatorAPI();
