/**
 * Fun animations and interactive elements for Divinator game
 */

document.addEventListener("DOMContentLoaded", function () {
  console.log("✨ Fun Divinator animations initialized!");
  createFloatingElements();
  setupConfetti();
  setupSoundEffects();
  makeElementsInteractive();
});

function createFloatingElements() {
  const container = document.querySelector(".container");
  const elements = ["✨", "🔮", "🪄", "⭐", "🌟", "💫", "🌙", "⚡"];

  for (let i = 0; i < 20; i++) {
    const element = document.createElement("div");
    element.className = "floating-element";
    element.textContent = elements[Math.floor(Math.random() * elements.length)];
    element.style.left = `${Math.random() * 100}%`;
    element.style.top = `${Math.random() * 100}%`;
    element.style.animationDuration = `${5 + Math.random() * 10}s`;
    element.style.animationDelay = `${Math.random() * 5}s`;
    container.appendChild(element);
  }
}

function setupConfetti() {
  const correctButton = document.getElementById("correct-button");
  if (correctButton) {
    correctButton.addEventListener("click", function () {
      launchConfetti();
    });
  }
}

function launchConfetti() {
  const container = document.querySelector(".container");

  for (let i = 0; i < 100; i++) {
    const confetti = document.createElement("div");
    confetti.className = "confetti";

    // Random colors
    const colors = [
      "#f44336",
      "#e91e63",
      "#9c27b0",
      "#673ab7",
      "#3f51b5",
      "#2196f3",
      "#03a9f4",
      "#00bcd4",
      "#009688",
      "#4CAF50",
      "#8BC34A",
      "#CDDC39",
      "#FFEB3B",
      "#FFC107",
      "#FF9800",
      "#FF5722",
    ];
    confetti.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];

    // Random position
    confetti.style.left = `${Math.random() * 100}%`;

    // Random rotation
    confetti.style.transform = `rotate(${Math.random() * 360}deg)`;

    // Random size
    const size = Math.random() * 10 + 5;
    confetti.style.width = `${size}px`;
    confetti.style.height = `${size}px`;

    // Random animation duration
    confetti.style.animationDuration = `${Math.random() * 3 + 2}s`;

    container.appendChild(confetti);

    // Remove after animation
    setTimeout(() => {
      confetti.remove();
    }, 5000);
  }
}

function setupSoundEffects() {
  // Create audio elements
  const sounds = {
    click: new Audio(
      "https://assets.mixkit.co/sfx/preview/mixkit-arcade-mechanical-bling-210.mp3"
    ),
    correct: new Audio(
      "https://assets.mixkit.co/sfx/preview/mixkit-winning-chimes-2015.mp3"
    ),
    wrong: new Audio(
      "https://assets.mixkit.co/sfx/preview/mixkit-retro-arcade-lose-2027.mp3"
    ),
    question: new Audio(
      "https://assets.mixkit.co/sfx/preview/mixkit-fairy-magic-sparkle-875.mp3"
    ),
  };

  // Add low volume
  Object.values(sounds).forEach((sound) => {
    sound.volume = 0.3;
  });

  // Add click sounds to buttons
  document.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      sounds.click.currentTime = 0;
      sounds.click.play();
    });
  });

  // Add correct/wrong sounds
  const correctButton = document.getElementById("correct-button");
  const wrongButton = document.getElementById("wrong-button");

  if (correctButton) {
    correctButton.addEventListener("click", () => {
      sounds.correct.play();
    });
  }

  if (wrongButton) {
    wrongButton.addEventListener("click", () => {
      sounds.wrong.play();
    });
  }

  // Play sound when new question appears
  const answerButtons = document.querySelectorAll(".answer-btn");
  answerButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setTimeout(() => {
        sounds.question.currentTime = 0;
        sounds.question.play();
      }, 500);
    });
  });
}

function makeElementsInteractive() {
  // Make the question text do a little bounce when hovered
  const questionText = document.getElementById("current-question");
  if (questionText) {
    questionText.addEventListener("mouseover", () => {
      questionText.classList.add("bounce");
    });

    questionText.addEventListener("mouseout", () => {
      questionText.classList.remove("bounce");
    });
  }

  // Add glow effect to buttons on hover
  document.querySelectorAll("button").forEach((button) => {
    button.addEventListener("mouseover", () => {
      button.classList.add("glow-effect");
    });

    button.addEventListener("mouseout", () => {
      button.classList.remove("glow-effect");
    });
  });

  // Add interactive category badges
  const categoryBadges = document.querySelectorAll(".category-badge");
  categoryBadges.forEach((badge) => {
    badge.addEventListener("click", () => {
      badge.classList.toggle("badge-pop");
      setTimeout(() => {
        badge.classList.remove("badge-pop");
      }, 500);
    });
  });
}

// Export functions for use in other scripts
window.DivinatorAnimations = {
  createConfettiExplosion,
  typeText,
  createThinkingBubbles,
  addGlowEffect,
  removeGlowEffect,
};
