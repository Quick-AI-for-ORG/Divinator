/**
 * API service for communicating with the Divinator backend
 */
class DivinatorAPI {
  constructor() {
    this.baseUrl = "http://192.168.1.169:5000"; // Flask server URL
    this.gameInitialized = false;
    this.currentCategory = null;
    this.currentMode = null;
  }

  /**
   * Initialize a game session
   * @param {string} category - The category of characters (pack name)
   * @param {string} mode - The game mode (classic or reverse)
   * @returns {Promise<Object>} - Game session data
   */
  async initGame(category, mode) {
    try {
      // Map category to pack filename
      const packName = this.getCategoryPackName(category);

      const response = await fetch(`${this.baseUrl}/configure`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pack: packName,
          mode: mode,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to initialize game");
      }

      const data = await response.json();
      this.gameInitialized = true;
      this.currentCategory = category;
      this.currentMode = mode;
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
    if (!this.gameInitialized) {
      throw new Error("Game not initialized");
    }

    if (this.currentMode !== "classic") {
      throw new Error("Not in classic mode");
    }

    try {
      const response = await fetch(`${this.baseUrl}/question`);

      if (!response.ok) {
        throw new Error("Failed to get question");
      }

      const data = await response.json();

      // Transform the response to match expected format
      if (data.game_over) {
        return {
          final_guess: data.guess,
          confidence: parseFloat(data.confidence.replace("%", "")) / 100,
          game_over: true,
        };
      }

      return {
        question: data.question,
        trait: data.question
          .replace("Does the character have ", "")
          .replace("?", ""),
        top_guesses: [
          {
            name: data.current_guess,
            confidence:
              parseFloat(data.current_confidence.replace("%", "")) / 100,
          },
        ],
      };
    } catch (error) {
      console.error("Error getting question:", error);
      throw error;
    }
  }

  /**
   * Submit an answer to a question in classic mode
   * @param {string} trait - The trait being asked about (not used in backend)
   * @param {string} answer - The answer (yes/no/maybe)
   * @returns {Promise<Object>} - Updated game state
   */
  async submitAnswer(trait, answer) {
    if (!this.gameInitialized) {
      throw new Error("Game not initialized");
    }

    if (this.currentMode !== "classic") {
      throw new Error("Not in classic mode");
    }

    try {
      const response = await fetch(`${this.baseUrl}/answer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          answer: answer,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit answer");
      }

      const data = await response.json();

      // Transform response to match expected format
      return {
        message: data.message,
        current_guess: data.current_guess,
        confidence: parseFloat(data.current_confidence.replace("%", "")) / 100,
      };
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
    if (!this.gameInitialized) {
      throw new Error("Game not initialized");
    }

    if (this.currentMode !== "reverse") {
      throw new Error("Not in reverse mode");
    }

    try {
      const response = await fetch(`${this.baseUrl}/identify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: question,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to ask question");
      }

      const data = await response.json();

      return {
        answer: data.response,
        trait: null, // Backend doesn't return trait info
      };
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
    if (!this.gameInitialized) {
      throw new Error("Game not initialized");
    }

    if (this.currentMode !== "reverse") {
      throw new Error("Not in reverse mode");
    }

    try {
      const response = await fetch(`${this.baseUrl}/identify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: "guess",
          user_guess: characterName,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit guess");
      }

      const data = await response.json();

      // Parse the response to determine if correct
      const isCorrect = data.response.toLowerCase().includes("correct");
      let actualCharacter = null;

      if (!isCorrect) {
        // Extract character name from "Nope! It was [character]." response
        const match = data.response.match(/It was (.+)\./);
        if (match) {
          actualCharacter = match[1];
        }
      }

      return {
        correct: isCorrect,
        actual_character: actualCharacter,
        game_over: data.game_over || false,
      };
    } catch (error) {
      console.error("Error making guess:", error);
      throw error;
    }
  }

  /**
   * Provide feedback on the final guess (learn from user)
   * @param {boolean} isCorrect - Whether the guess was correct
   * @param {string} correctCharacter - The correct character name if the guess was wrong
   * @returns {Promise<Object>} - Confirmation data
   */
  async provideFeedback(isCorrect, correctCharacter = null) {
    if (!this.gameInitialized) {
      throw new Error("Game not initialized");
    }

    try {
      // Only send learning request if the guess was wrong and we have a correction
      if (!isCorrect && correctCharacter) {
        const response = await fetch(`${this.baseUrl}/learn`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            entry: correctCharacter,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to submit feedback");
        }

        return await response.json();
      }

      // If guess was correct, just return success
      return {
        message: "Feedback received successfully!",
      };
    } catch (error) {
      console.error("Error providing feedback:", error);
      throw error;
    }
  }

  /**
   * Get available categories (static list since no backend endpoint)
   * @returns {Promise<Array>} - List of available categories
   */
  async getCategories() {
    // Return static list since backend doesn't have this endpoint
    return [
      { id: "video-game", pack: "video_game" },
      { id: "disney", pack: "disney" },
      { id: "star-wars", pack: "star_wars" },
      { id: "harry-potter", pack: "harry_potter" },
      { id: "comic", pack: "comic_books" },
      { id: "anime", pack: "anime" },
    ];
  }

  /**
   * Map category ID to pack filename
   * @param {string} category - Category ID
   * @returns {string} - Pack filename
   * @private
   */
  getCategoryPackName(category) {
    const categoryMap = {
      "video-game": "video_game",
      disney: "disney",
      "star-wars": "star_wars",
      "harry-potter": "harry_potter",
      comic: "comic",
      anime: "anime",
    };

    return categoryMap[category] || `${category}_cleaned.csv`;
  }

  /**
   * Reset the API state
   */
  reset() {
    this.gameInitialized = false;
    this.currentCategory = null;
    this.currentMode = null;
  }
}

// Create a global instance
const divinatorAPI = new DivinatorAPI();
