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
  const topGuessImage = document.querySelector(".guess-img");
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
      } else {
        addAIResponse(`❌ Nope! It was ${result.actual_character}.`);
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

      // Set placeholder image (in a real app, you'd use actual character images)
      topGuessImage.src = getCharacterImageUrl(topGuess.name, selectedCategory);
    }
  }

  // Update reverse game UI
  function updateReverseGameUI() {
    // Update category badge
    categoryBadges.forEach((badge) => {
      badge.textContent = getCategoryDisplayName(selectedCategory);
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
