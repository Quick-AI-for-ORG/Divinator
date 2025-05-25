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

    // Add subtle animation to crystal ball
    const crystalBall = document.querySelector(".crystal-ball");
    crystalBall.classList.add("pulse");
    setTimeout(() => {
      crystalBall.classList.remove("pulse");
    }, 1000);
  }

  // Process answer and go to next question
  function processAnswer(answer) {
    // Store the answer
    answers.push({
      question: currentQuestionEl.textContent,
      answer: answer,
    });

    // Update question number
    currentQuestionNumber++;

    // Check if we should show result
    if (currentQuestionNumber > totalQuestions) {
      showResult();
    } else {
      getNextQuestion();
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

    // Show result container
    resultContainer.classList.remove("hidden");
  }

  // Reset the game
  function resetGame() {
    currentQuestionNumber = 1;
    answers = [];
    shuffleArray(questions);
    resultContainer.classList.add("hidden");
    getNextQuestion();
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
