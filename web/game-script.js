document.addEventListener("DOMContentLoaded", function () {
  // Get game mode and selected categories from localStorage
  const gameMode = localStorage.getItem("gameMode") || "classic";
  const selectedCategories =
    JSON.parse(localStorage.getItem("selectedCategories")) || [];

  // Game state variables
  let currentQuestionNumber = 1;
  const totalQuestions = 20;
  let answers = [];

  // Element references
  const questionNumberEl = document.getElementById("question-number");
  const questionTotalEl = document.getElementById("question-total");
  const currentQuestionEl = document.getElementById("current-question");
  const answerButtons = document.querySelectorAll(".answer-btn");
  const restartButton = document.getElementById("restart-button");
  const giveUpButton = document.getElementById("give-up-button");
  const resultContainer = document.getElementById("result-container");
  const characterNameEl = document.getElementById("character-name");
  const confidenceLevelEl = document.getElementById("confidence-level");
  const confidencePercentageEl = document.getElementById(
    "confidence-percentage"
  );
  const correctButton = document.getElementById("correct-button");
  const wrongButton = document.getElementById("wrong-button");
  const categoryBadgesContainer = document.getElementById("category-badges");

  // Initialize question counter
  questionNumberEl.textContent = currentQuestionNumber;
  questionTotalEl.textContent = totalQuestions;

  // Crystal ball enhancement
  const crystalBall = document.querySelector(".crystal-ball");
  const crystalInner = document.createElement("div");
  crystalInner.className = "crystal-inner";
  crystalBall.appendChild(crystalInner);

  // Add mist effect inside the crystal ball
  const mistEffect = document.createElement("div");
  mistEffect.className = "mist-effect";
  crystalInner.appendChild(mistEffect);

  // Create sparkles for the crystal ball
  for (let i = 0; i < 15; i++) {
    const sparkle = document.createElement("div");
    sparkle.className = "sparkle";
    sparkle.style.left = `${Math.random() * 100}%`;
    sparkle.style.top = `${Math.random() * 100}%`;
    sparkle.style.animationDelay = `${Math.random() * 5}s`;
    sparkle.style.animationDuration = `${2 + Math.random() * 3}s`;
    crystalBall.appendChild(sparkle);
  }

  // Make crystal ball interactive
  crystalBall.addEventListener("click", function () {
    this.classList.add("crystal-ball-active");
    setTimeout(() => {
      this.classList.remove("crystal-ball-active");
    }, 1000);
  });

  crystalBall.addEventListener("mouseover", function () {
    this.classList.add("crystal-ball-hover");
  });

  crystalBall.addEventListener("mouseout", function () {
    this.classList.remove("crystal-ball-hover");
  });

  // Map from category id to friendly name
  const categoryLabels = {
    disney: "Disney",
    videogame: "Video Games",
    starwars: "Star Wars",
    hp: "Harry Potter",
    comics: "Comics",
  };

  // Map from category id to icon class
  const categoryIcons = {
    disney: "disney-icon",
    videogame: "videogame-icon",
    starwars: "starwars-icon",
    hp: "hp-icon",
    comics: "comics-icon",
  };

  // Load and display selected categories
  function loadSelectedCategories() {
    if (selectedCategories.length === 0) {
      // No categories selected, redirect back to category selection
      window.location.href = "category-select.html";
      return;
    }

    // Create and append badges for each category
    selectedCategories.forEach((category) => {
      const badge = document.createElement("div");
      badge.className = "category-badge";

      const icon = document.createElement("div");
      icon.className = `badge-icon ${categoryIcons[category] || ""}`;

      const label = document.createElement("span");
      label.textContent = categoryLabels[category] || category;

      badge.appendChild(icon);
      badge.appendChild(label);

      categoryBadgesContainer.appendChild(badge);
    });
  }

  // Array of potential questions
  const questions = [
    "Does your character have magical powers?",
    "Is your character human?",
    "Is your character female?",
    "Is your character from a movie?",
    "Is your character a villain?",
    "Does your character fly?",
    "Is your character a princess?",
    "Does your character have a sidekick?",
    "Is your character related to royalty?",
    "Does your character have a love interest?",
    "Is your character an animal?",
    "Is your character young?",
    "Does your character use weapons?",
    "Is your character muscular?",
    "Does your character have special abilities?",
    "Is your character a protagonist?",
    "Does your character have a tragic backstory?",
    "Is your character funny?",
    "Does your character have dark hair?",
    "Is your character smart?",
    "Does your character wear distinctive clothing?",
    "Is your character popular?",
    "Does your character have enemies?",
    "Is your character brave?",
    "Does your character have blue eyes?",
  ];

  // Shuffle questions array for more variety
  function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  // Get next question
  function getNextQuestion() {
    if (currentQuestionNumber > questions.length) {
      // Out of questions, show a guess
      showResult();
      return;
    }

    // Update question number display
    questionNumberEl.textContent = currentQuestionNumber;

    // Get question and display it
    const questionIndex = (currentQuestionNumber - 1) % questions.length;
    currentQuestionEl.textContent = questions[questionIndex];

    // Enhanced crystal ball animation
    crystalBall.classList.add("pulse");
    crystalInner.classList.add("glow");

    // Add a temporary question visual inside the crystal
    const questionVisual = document.createElement("div");
    questionVisual.className = "question-visual";
    questionVisual.textContent = "?";
    crystalInner.appendChild(questionVisual);

    setTimeout(() => {
      crystalBall.classList.remove("pulse");
      crystalInner.classList.remove("glow");
      questionVisual.classList.add("fade-out");
      setTimeout(() => {
        questionVisual.remove();
      }, 500);
    }, 1500);
  }

  // Process answer and go to next question
  function processAnswer(answer) {
    // Store the answer
    answers.push({
      question: currentQuestionEl.textContent,
      answer: answer,
    });

    // Visual feedback in crystal ball based on answer
    const answerVisual = document.createElement("div");
    answerVisual.className = `answer-visual ${answer}`;

    if (answer === "yes") {
      answerVisual.textContent = "✓";
      crystalInner.classList.add("yes-glow");
    } else if (answer === "no") {
      answerVisual.textContent = "✗";
      crystalInner.classList.add("no-glow");
    } else {
      answerVisual.textContent = "?";
      crystalInner.classList.add("maybe-glow");
    }

    crystalInner.appendChild(answerVisual);

    setTimeout(() => {
      crystalInner.classList.remove("yes-glow", "no-glow", "maybe-glow");
      answerVisual.classList.add("fade-out");
      setTimeout(() => {
        answerVisual.remove();
      }, 500);
    }, 1000);

    // Update question number
    currentQuestionNumber++;

    // Check if we should show result
    if (currentQuestionNumber > totalQuestions) {
      showResult();
    } else {
      setTimeout(() => {
        getNextQuestion();
      }, 1500); // Delay next question to allow for animation
    }
  }

  // Show the result
  function showResult() {
    // Calculate a "confidence" based on the number of definitive answers
    const definiteAnswers = answers.filter((a) => a.answer !== "maybe").length;
    const confidence = Math.min(
      95,
      Math.round((definiteAnswers / answers.length) * 100)
    );

    // Special crystal ball reveal animation
    crystalBall.classList.add("reveal-character");
    crystalInner.classList.add("super-glow");

    // Create floating particles for dramatic effect
    for (let i = 0; i < 30; i++) {
      const particle = document.createElement("div");
      particle.className = "reveal-particle";
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 100}%`;
      particle.style.animationDelay = `${Math.random() * 1}s`;
      crystalBall.appendChild(particle);

      setTimeout(() => {
        particle.remove();
      }, 3000);
    }

    // Mock character selection (in a real app, this would be based on the answers)
    let character;

    if (selectedCategories.includes("disney")) {
      character = "Mickey Mouse";
    } else if (selectedCategories.includes("videogame")) {
      character = "Mario";
    } else if (selectedCategories.includes("starwars")) {
      character = "Luke Skywalker";
    } else if (selectedCategories.includes("hp")) {
      character = "Harry Potter";
    } else if (selectedCategories.includes("comics")) {
      character = "Spider-Man";
    } else {
      character = "Unknown Character";
    }

    // Set result data
    characterNameEl.textContent = character;
    confidenceLevelEl.style.width = `${confidence}%`;
    confidencePercentageEl.textContent = `${confidence}%`;

    // Show result container after animation
    setTimeout(() => {
      crystalBall.classList.remove("reveal-character");
      crystalInner.classList.remove("super-glow");
      resultContainer.classList.remove("hidden");
    }, 2500);
  }

  // Reset the game
  function resetGame() {
    currentQuestionNumber = 1;
    answers = [];
    shuffleArray(questions);
    resultContainer.classList.add("hidden");

    // Reset animation classes
    crystalBall.classList.remove(
      "reveal-character",
      "pulse",
      "crystal-ball-active"
    );
    crystalInner.classList.remove(
      "glow",
      "super-glow",
      "yes-glow",
      "no-glow",
      "maybe-glow"
    );

    // Clear any remaining particles/visuals
    document
      .querySelectorAll(".reveal-particle, .question-visual, .answer-visual")
      .forEach((el) => {
        el.remove();
      });

    // Add reset animation
    crystalBall.classList.add("reset-animation");
    setTimeout(() => {
      crystalBall.classList.remove("reset-animation");
      getNextQuestion();
    }, 1000);
  }

  // Event listeners for answer buttons
  answerButtons.forEach((button) => {
    button.addEventListener("click", function () {
      const answer = this.getAttribute("data-answer");
      processAnswer(answer);
    });
  });

  // Event listener for restart button
  restartButton.addEventListener("click", function () {
    resetGame();
  });

  // Event listener for give up button
  giveUpButton.addEventListener("click", function () {
    showResult();
  });

  // Event listeners for result buttons
  correctButton.addEventListener("click", function () {
    alert("Great! I guessed correctly!");
    resetGame();
  });

  wrongButton.addEventListener("click", function () {
    alert("I'll try to do better next time!");
    resetGame();
  });

  // Initialize the game
  loadSelectedCategories();
  shuffleArray(questions);
  getNextQuestion();
});
