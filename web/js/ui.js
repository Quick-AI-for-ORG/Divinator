document.addEventListener("DOMContentLoaded", () => {
  // Screen elements
  const screens = {
    category: document.getElementById("category-screen"),
    mode: document.getElementById("mode-screen"),
    classicGame: document.getElementById("classic-game-screen"),
    reverseGame: document.getElementById("reverse-game-screen"),
    result: document.getElementById("result-screen"),
    loading: document.getElementById("loading-screen"),
  };

  // UI elements
  const categoryCards = document.querySelectorAll(".category-card");
  const modeCards = document.querySelectorAll(".mode-card");
  const backToCategoryBtn = document.getElementById("back-to-category");
  const restartButtons = document.querySelectorAll(".restart-button");
  const answerButtons = document.querySelectorAll(".answer-btn");
  const progressBar = document.querySelector(".progress-bar");
  const categoryBadges = document.querySelectorAll(".category-badge");

  // Reverse mode elements
  const questionInput = document.getElementById("question-input");
  const askButton = document.getElementById("ask-button");
  const conversationLog = document.querySelector(".conversation-log");
  const makeGuessBtn = document.getElementById("make-guess-btn");
  const guessInput = document.getElementById("guess-input");
  const submitGuessBtn = document.getElementById("submit-guess-btn");
  const guessInputContainer = document.getElementById("guess-input-container");

  // Result screen elements
  const finalGuessElement = document.querySelector(".final-guess");
  const confidenceFill = document.querySelector(".confidence-big-fill");
  const confidenceText = document.querySelector(".confidence-big-text");
  const resultImg = document.querySelector(".result-img");
  const correctGuessBtn = document.getElementById("correct-guess");
  const wrongGuessBtn = document.getElementById("wrong-guess");
  const correctionContainer = document.querySelector(".correction-container");
  const correctionInput = document.getElementById("correction-input");
  const submitCorrectionBtn = document.getElementById("submit-correction");

  // Game elements
  const questionElement = document.querySelector(".question");
  const traitElement = document.querySelector(".trait");
  const topGuessName = document.querySelector(".guess-name");
  const confidenceBarFill = document.querySelector(".confidence-fill");
  const confidenceBarText = document.querySelector(".confidence-text");
  const thinkingElement = document.querySelector(".thinking");

  // Initialize game state
  let selectedCategory = null;
  let selectedMode = null;

  // Set up game state change listener
  divinatorGame.setStateChangeCallback(handleGameStateChange);

  // Category selection
  categoryCards.forEach((card) => {
    card.addEventListener("click", () => {
      selectedCategory = card.dataset.category;
      showScreen("mode");
    });
  });

  // Mode selection
  modeCards.forEach((card) => {
    card.addEventListener("click", async () => {
      selectedMode = card.dataset.mode;
      showScreen("loading");
      try {
        await divinatorGame.startGame(selectedCategory, selectedMode);
        if (selectedMode === "classic") {
          showScreen("classicGame");
          updateClassicGameUI();
        } else {
          showScreen("reverseGame");
          updateReverseGameUI();
        }
      } catch (error) {
        console.error("Failed to start game:", error);
        alert("Failed to start game. Please try again.");
        showScreen("category");
      }
    });
  });

  // Back button
  backToCategoryBtn.addEventListener("click", () => {
    showScreen("category");
  });

  // Restart buttons
  restartButtons.forEach((button) => {
    button.addEventListener("click", () => {
      showScreen("category");
    });
  });

  // Answer buttons (classic mode)
  answerButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const answer = button.dataset.answer;
      showThinking(true);

      try {
        await divinatorGame.submitAnswer(answer);
        updateClassicGameUI();
      } catch (error) {
        console.error("Error submitting answer:", error);
        alert("Something went wrong. Please try again.");
      }
    });
  });

  // Ask question (reverse mode)
  askButton.addEventListener("click", async () => {
    const question = questionInput.value.trim();
    if (!question) return;

    addUserQuestion(question);
    questionInput.value = "";
    questionInput.disabled = true;
    askButton.disabled = true;

    try {
      const response = await divinatorGame.askQuestion(question);
      addAIResponse(response.answer);
    } catch (error) {
      console.error("Error asking question:", error);
      addAIResponse("Sorry, something went wrong. Please try again.");
    }

    questionInput.disabled = false;
    askButton.disabled = false;
    questionInput.focus();
  });

  // Question input enter key
  questionInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !questionInput.disabled) {
      askButton.click();
    }
  });

  // Make guess button (reverse mode)
  makeGuessBtn.addEventListener("click", () => {
    guessInputContainer.classList.toggle("hidden");
    if (!guessInputContainer.classList.contains("hidden")) {
      guessInput.focus();
    }
  });

  // Submit guess (reverse mode)
  submitGuessBtn.addEventListener("click", async () => {
    const guess = guessInput.value.trim();
    if (!guess) return;

    guessInput.disabled = true;
    submitGuessBtn.disabled = true;

    try {
      const result = await divinatorGame.makeGuess(guess);

      if (result.correct) {
        addAIResponse(`🎉 Correct! You guessed it!`);
        // Show play again options after correct guess
        setTimeout(() => {
          showReversePlayAgainOptions(true);
        }, 1500);
      } else {
        addAIResponse(`❌ Nope! It was ${result.actual_character}.`);
        // Show play again options after wrong guess
        setTimeout(() => {
          showReversePlayAgainOptions(false);
        }, 1500);
      }

      // Disable further guessing
      makeGuessBtn.disabled = true;
      guessInputContainer.classList.add("hidden");
    } catch (error) {
      console.error("Error submitting guess:", error);
      addAIResponse("Sorry, something went wrong with your guess.");
      guessInput.disabled = false;
      submitGuessBtn.disabled = false;
    }
  });

  // Guess input enter key
  guessInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !guessInput.disabled) {
      submitGuessBtn.click();
    }
  });

  // Result screen - correct guess
  correctGuessBtn.addEventListener("click", async () => {
    try {
      await divinatorGame.provideFeedback(true);
      showScreen("category");
    } catch (error) {
      console.error("Error submitting feedback:", error);
      alert("Failed to submit feedback. Please try again.");
    }
  });

  // Result screen - wrong guess
  wrongGuessBtn.addEventListener("click", () => {
    correctionContainer.classList.remove("hidden");
    correctionInput.focus();
  });

  // Submit correction
  submitCorrectionBtn.addEventListener("click", async () => {
    const correction = correctionInput.value.trim();
    if (!correction) return;

    try {
      await divinatorGame.provideFeedback(false, correction);
      correctionContainer.classList.add("hidden");
      showScreen("category");
    } catch (error) {
      console.error("Error submitting correction:", error);
      alert("Failed to submit correction. Please try again.");
    }
  });

  // Show a specific screen
  function showScreen(screenName) {
    Object.keys(screens).forEach((key) => {
      screens[key].classList.remove("active");
    });
    screens[screenName].classList.add("active");
  }

  // Handle game state changes
  function handleGameStateChange(game, event) {
    if (event === "final_guess") {
      showFinalGuess(game.finalGuess, game.finalConfidence);
    } else if (game.gameMode === "classic") {
      updateClassicGameUI();
    } else {
      updateReverseGameUI();
    }
  }

  // Update classic game UI
  function updateClassicGameUI() {
    // Update category badge
    categoryBadges.forEach((badge) => {
      badge.textContent = getCategoryDisplayName(selectedCategory);
    });

    // Update progress
    const progress = divinatorGame.getProgress();
    progressBar.style.width = `${progress}%`;

    // Update question
    if (divinatorGame.currentQuestion) {
      questionElement.innerHTML = divinatorGame.currentQuestion;
      if (divinatorGame.currentTrait) {
        traitElement.textContent = formatTraitName(divinatorGame.currentTrait);
      }
      showThinking(false);
    }

    // Update top guess
    if (divinatorGame.guesses && divinatorGame.guesses.length > 0) {
      const topGuess = divinatorGame.guesses[0];
      topGuessName.textContent = topGuess.name;
      confidenceBarFill.style.width = `${topGuess.confidence * 100}%`;
      confidenceBarText.textContent = `${Math.round(
        topGuess.confidence * 100
      )}%`;

      // Check if confidence is 90% or higher for final guess
      if (topGuess.confidence >= 0.9) {
        showFinalGuessConfirmation(topGuess.name, topGuess.confidence);
        return;
      }
    }
  }

  // Show play again options for reverse mode
  function showReversePlayAgainOptions(success) {
    const actionButtons = document.querySelector(".action-buttons");
    actionButtons.innerHTML = `
      <div class="reverse-play-again-section">
        <h4>${success ? "🎉 Well done!" : "Better luck next time!"}</h4>
        <div class="reverse-play-again-buttons">
          <button class="guess-toggle-btn reverse-play-again-btn" id="reverse-play-again-btn">
            <i class="fas fa-redo"></i> Play Again
          </button>
          <button class="guess-toggle-btn reverse-menu-btn" id="reverse-main-menu-btn">
            <i class="fas fa-home"></i> Main Menu
          </button>
        </div>
      </div>
    `;

    document
      .getElementById("reverse-play-again-btn")
      .addEventListener("click", () => {
        // Clear conversation and restart reverse mode
        conversationLog.innerHTML = "";

        // Reset input fields
        if (questionInput) {
          questionInput.value = "";
          questionInput.disabled = false;
        }
        if (guessInput) {
          guessInput.value = "";
          guessInput.disabled = false;
        }
        if (askButton) askButton.disabled = false;
        if (submitGuessBtn) submitGuessBtn.disabled = false;
        if (makeGuessBtn) makeGuessBtn.disabled = false;

        // Hide guess input container
        guessInputContainer.classList.add("hidden");

        // Restart the game
        location.reload();
      });

    document
      .getElementById("reverse-main-menu-btn")
      .addEventListener("click", () => {
        showScreen("category");
      });
  }

  // Update reverse game UI
  function updateReverseGameUI() {
    // Update category badge
    categoryBadges.forEach((badge) => {
      badge.textContent = getCategoryDisplayName(selectedCategory);
    });

    // Clear any existing conversation if this is a fresh start
    if (divinatorGame.reverseConversation.length === 0) {
      conversationLog.innerHTML = "";

      // Add welcome message
      const welcomeDiv = document.createElement("div");
      welcomeDiv.classList.add("ai-response");
      welcomeDiv.innerHTML = `🎭 I've picked a character from <strong>${getCategoryDisplayName(
        selectedCategory
      )}</strong>! Ask me yes/no questions to figure out who it is.`;
      conversationLog.appendChild(welcomeDiv);
      conversationLog.scrollTop = conversationLog.scrollHeight;
    }

    // Enable input if game is active and clear any previous values
    if (questionInput) {
      questionInput.value = "";
      questionInput.disabled = false;
      questionInput.focus();
    }
    if (guessInput) {
      guessInput.value = "";
      guessInput.disabled = false;
    }
    if (askButton) {
      askButton.disabled = false;
    }
    if (makeGuessBtn) {
      makeGuessBtn.disabled = false;
    }
    if (submitGuessBtn) {
      submitGuessBtn.disabled = false;
    }

    // Make sure guess input container is hidden initially
    if (guessInputContainer) {
      guessInputContainer.classList.add("hidden");
    }
  }

  // Show final guess confirmation
  function showFinalGuessConfirmation(character, confidence) {
    questionElement.innerHTML = `I'm thinking of... <strong>${character}</strong>?`;
    traitElement.textContent = `${Math.round(confidence * 100)}% confident`;

    // Replace answer buttons with Yes/No buttons
    const answersContainer = document.querySelector(".answers");
    answersContainer.innerHTML = `
      <button class="answer-btn" id="final-yes-btn" data-answer="yes">
        <i class="fas fa-check"></i> Yes, that's right!
      </button>
      <button class="answer-btn" id="final-no-btn" data-answer="no">
        <i class="fas fa-times"></i> No, that's wrong
      </button>
    `;

    // Add event listeners for final guess buttons
    document
      .getElementById("final-yes-btn")
      .addEventListener("click", handleCorrectFinalGuess);
    document
      .getElementById("final-no-btn")
      .addEventListener("click", handleWrongFinalGuess);
  }

  // Handle correct final guess
  function handleCorrectFinalGuess() {
    // Show success animation
    showSuccessAnimation();

    // Show play again options after animation
    setTimeout(() => {
      showPlayAgainOptions(true);
    }, 2000);
  }

  // Handle wrong final guess
  function handleWrongFinalGuess() {
    // Show correction input
    const answersContainer = document.querySelector(".answers");
    answersContainer.innerHTML = `
      <div class="correction-section">
        <h4>Help me learn! Who were you thinking of?</h4>
        <div class="correction-input-group">
          <input type="text" id="final-correction-input" placeholder="Enter the correct character name">
          <button id="submit-final-correction" class="answer-btn">
            <i class="fas fa-paper-plane"></i> Submit
          </button>
        </div>
      </div>
    `;

    document
      .getElementById("submit-final-correction")
      .addEventListener("click", submitFinalCorrection);
    document
      .getElementById("final-correction-input")
      .addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          submitFinalCorrection();
        }
      });

    document.getElementById("final-correction-input").focus();
  }

  // Submit final correction
  async function submitFinalCorrection() {
    const correctionInput = document.getElementById("final-correction-input");
    const correction = correctionInput.value.trim();

    if (!correction) return;

    correctionInput.disabled = true;
    document.getElementById("submit-final-correction").disabled = true;

    try {
      // Make learn request to backend
      const response = await fetch(`${divinatorAPI.baseUrl}/learn`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          entry: correction,
        }),
      });

      if (response.ok) {
        // Show thank you message
        const answersContainer = document.querySelector(".answers");
        answersContainer.innerHTML = `
          <div class="thank-you-message">
            <h4><i class="fas fa-heart"></i> Thank you for teaching me!</h4>
            <p>I'll remember that it was <strong>${correction}</strong></p>
          </div>
        `;

        setTimeout(() => {
          showPlayAgainOptions(false);
        }, 2000);
      } else {
        throw new Error("Failed to submit correction");
      }
    } catch (error) {
      console.error("Error submitting correction:", error);
      alert("Failed to submit correction. Please try again.");
      correctionInput.disabled = false;
      document.getElementById("submit-final-correction").disabled = false;
    }
  }

  // Show success animation
  function showSuccessAnimation() {
    const gameScreen = document.getElementById("classic-game-screen");

    // Add success overlay
    const successOverlay = document.createElement("div");
    successOverlay.className = "success-overlay";
    successOverlay.innerHTML = `
      <div class="success-content">
        <div class="success-icon">🎉</div>
        <h2>Fantastic!</h2>
        <p>I guessed it correctly!</p>
        <div class="success-sparkles">
          <span>✨</span><span>🌟</span><span>⭐</span><span>💫</span>
        </div>
      </div>
    `;

    gameScreen.appendChild(successOverlay);

    // Add animation class
    setTimeout(() => {
      successOverlay.classList.add("animate");
    }, 100);

    // Remove overlay and show play again options after animation
    setTimeout(() => {
      successOverlay.remove();
      showPlayAgainOptions(true);
    }, 2500);
  }

  // Show play again options
  function showPlayAgainOptions(success) {
    const answersContainer = document.querySelector(".answers");
    answersContainer.innerHTML = `
      <div class="play-again-section">
        <h4>${success ? "🎉 Great game!" : "Thanks for helping me learn!"}</h4>
        <div class="play-again-buttons">
          <button class="answer-btn play-again-btn" id="play-again-btn">
            <i class="fas fa-redo"></i> Play Again
          </button>
          <button class="answer-btn menu-btn" id="main-menu-btn">
            <i class="fas fa-home"></i> Main Menu
          </button>
        </div>
      </div>
    `;

    document.getElementById("play-again-btn").addEventListener("click", () => {
      // Remove any overlays
      const overlay = document.querySelector(".success-overlay");
      if (overlay) overlay.remove();

      // Restart the game
      location.reload();
    });

    document.getElementById("main-menu-btn").addEventListener("click", () => {
      showScreen("category");
    });
  }

  // Show thinking animation
  function showThinking(visible) {
    thinkingElement.style.display = visible ? "block" : "none";
    document.querySelector(".question").style.display = visible
      ? "none"
      : "block";
    document.querySelector(".answers").style.display = visible
      ? "none"
      : "flex";
  }

  // Show final guess screen
  function showFinalGuess(character, confidence) {
    finalGuessElement.textContent = character;
    confidenceFill.style.width = `${confidence * 100}%`;
    confidenceText.textContent = `${Math.round(confidence * 100)}% Confident`;
    resultImg.src = getCharacterImageUrl(character, selectedCategory);
    showScreen("result");
  }

  // Add user question to conversation log
  function addUserQuestion(question) {
    const questionDiv = document.createElement("div");
    questionDiv.classList.add("user-question");
    questionDiv.textContent = question;
    conversationLog.appendChild(questionDiv);
    conversationLog.scrollTop = conversationLog.scrollHeight;
  }

  // Add AI response to conversation log
  function addAIResponse(response) {
    const responseDiv = document.createElement("div");
    responseDiv.classList.add("ai-response");
    responseDiv.textContent = response;
    conversationLog.appendChild(responseDiv);
    conversationLog.scrollTop = conversationLog.scrollHeight;
  }

  // Helper function to format trait names for display
  function formatTraitName(trait) {
    return trait.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  }

  // Helper function to get category display name
  function getCategoryDisplayName(category) {
    const displayNames = {
      "video-game": "Video Game",
      disney: "Disney",
      "star-wars": "Star Wars",
      "harry-potter": "Harry Potter",
      comic: "Comic Books",
      anime: "Anime",
    };
    return displayNames[category] || category;
  }

  // Helper function to get character image URL (placeholder)
  function getCharacterImageUrl(character, category) {
    // In a real implementation, you would have actual character images
    return `img/characters/${category}/${character
      .toLowerCase()
      .replace(/\s+/g, "_")}.jpg`;
  }

  // Start with category selection screen
  showScreen("category");
});
