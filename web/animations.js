/**
 * Divinator Animations
 * Fun animation effects to enhance the user experience
 */

// Initialize when the DOM is fully loaded
document.addEventListener("DOMContentLoaded", function () {
  console.log("🎮 Divinator animations initialized!");
  createMagicStars();
  addPulseEffect();
  setupButtonEffects();
});

/**
 * Creates twinkling stars in the background
 */
function createMagicStars() {
  const container = document.createElement("div");
  container.className = "magic-stars";
  document.body.appendChild(container);

  // Create multiple stars with random positions
  for (let i = 0; i < 50; i++) {
    setTimeout(() => {
      const star = document.createElement("div");
      star.className = "magic-star";

      // Random position
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;

      // Random size
      const size = 2 + Math.random() * 6;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;

      // Random delay and duration
      const delay = Math.random() * 10;
      const duration = 5 + Math.random() * 15;
      star.style.animation = `twinkle ${duration}s ${delay}s infinite`;

      // Random color (different shades of primary color)
      const hue = 260 + Math.random() * 40; // Purple-ish hues
      const saturation = 70 + Math.random() * 30;
      const lightness = 50 + Math.random() * 30;
      star.style.backgroundColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;

      container.appendChild(star);
    }, i * 100); // Stagger the creation for a more natural effect
  }
}

/**
 * Adds pulse effects to key elements
 */
function addPulseEffect() {
  // Add pulse to header
  const header = document.querySelector("header h1");
  if (header) {
    header.classList.add("pulse-text");
  }

  // Add subtle floating animation to category cards
  const cards = document.querySelectorAll(".category-card, .mode-card");
  cards.forEach((card, index) => {
    card.style.animationDelay = `${index * 0.2}s`;
    card.classList.add("float-in");
  });
}

/**
 * Creates confetti explosion effect
 * @param {HTMLElement} targetElement - Element to center the explosion on
 * @param {number} particles - Number of confetti particles
 */
function createConfettiExplosion(targetElement, particles = 50) {
  const container = document.createElement("div");
  container.className = "confetti-container";
  document.body.appendChild(container);

  const rect = targetElement.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  // Create confetti particles
  for (let i = 0; i < particles; i++) {
    const confetti = document.createElement("div");
    confetti.className = "confetti";

    // Random size
    const size = 5 + Math.random() * 10;
    confetti.style.width = `${size}px`;
    confetti.style.height = `${size}px`;

    // Random position around the center
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 20;
    confetti.style.left = `${centerX + Math.cos(angle) * distance}px`;
    confetti.style.top = `${centerY + Math.sin(angle) * distance}px`;

    // Random color
    const colors = [
      "var(--primary)",
      "var(--secondary)",
      "#ff4081",
      "#ffd54f",
      "#4caf50",
      "#2196f3",
    ];
    confetti.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];

    // Random shape
    const shapes = ["circle", "square", "triangle"];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];
    if (shape === "circle") {
      confetti.style.borderRadius = "50%";
    } else if (shape === "triangle") {
      confetti.style.width = "0";
      confetti.style.height = "0";
      confetti.style.backgroundColor = "transparent";
      confetti.style.borderLeft = `${size / 2}px solid transparent`;
      confetti.style.borderRight = `${size / 2}px solid transparent`;
      confetti.style.borderBottom = `${size}px solid ${
        colors[Math.floor(Math.random() * colors.length)]
      }`;
    }

    // Random rotation and movement
    const duration = 1 + Math.random() * 2;
    const xDistance = (Math.random() - 0.5) * window.innerWidth * 0.7;
    const yDistance = window.innerHeight * 0.7;
    confetti.style.animation = `confetti-fall ${duration}s forwards cubic-bezier(0.1, 0.8, 0.3, 1)`;
    confetti.style.transform = `translate(${xDistance}px, ${yDistance}px) rotate(${
      Math.random() * 720
    }deg)`;

    container.appendChild(confetti);
  }

  // Remove container after animations complete
  setTimeout(() => {
    container.remove();
  }, 3000);
}

/**
 * Setup interactive button effects
 */
function setupButtonEffects() {
  const buttons = document.querySelectorAll("button");
  buttons.forEach((button) => {
    // Add ripple effect on click
    button.addEventListener("click", function (e) {
      const ripple = document.createElement("span");
      ripple.classList.add("ripple-effect");

      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);

      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;

      this.appendChild(ripple);

      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });

  // Special effect for correct guess button
  const correctButton = document.getElementById("correct-guess");
  if (correctButton) {
    correctButton.addEventListener("click", function () {
      createConfettiExplosion(this);
      document.body.classList.add("celebration");

      // Add the tada animation to the result container
      const resultContainer = document.querySelector(".result-container");
      if (resultContainer) {
        resultContainer.classList.add("tada");
      }

      // Play celebration sound if available
      const audio = new Audio("./sounds/success.mp3");
      audio.volume = 0.5;
      audio.play().catch((err) => console.log("Audio not available"));
    });
  }

  // Shake effect for wrong guess button
  const wrongButton = document.getElementById("wrong-guess");
  if (wrongButton) {
    wrongButton.addEventListener("click", function () {
      const resultContainer = document.querySelector(".result-container");
      if (resultContainer) {
        resultContainer.classList.add("shake");
        setTimeout(() => {
          resultContainer.classList.remove("shake");
        }, 500);
      }
    });
  }
}

/**
 * Apply typing animation to text
 * @param {HTMLElement} element - Element to apply typing effect to
 * @param {string} text - Text to type
 * @param {number} speed - Typing speed in milliseconds
 */
function typeText(element, text, speed = 50) {
  let i = 0;
  element.textContent = "";

  function type() {
    if (i < text.length) {
      element.textContent += text.charAt(i);
      i++;
      setTimeout(type, speed);
    }
  }

  type();
}

/**
 * Creates a floating bubble effect for AI thinking
 * @param {HTMLElement} container - Container element
 */
function createThinkingBubbles(container) {
  // Clear existing bubbles
  const existingBubbles = container.querySelectorAll(".thinking-bubble");
  existingBubbles.forEach((bubble) => bubble.remove());

  // Create new bubbles
  for (let i = 0; i < 5; i++) {
    const bubble = document.createElement("div");
    bubble.className = "thinking-bubble";

    // Random size
    const size = 5 + Math.random() * 10;
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;

    // Random position within container
    bubble.style.left = `${10 + i * 15}px`;
    bubble.style.bottom = "0";

    // Random animation delay
    bubble.style.animationDelay = `${i * 0.15}s`;

    container.appendChild(bubble);
  }
}

// Export functions for use in other scripts
window.DivinatorAnimations = {
  createConfettiExplosion,
  typeText,
  createThinkingBubbles,
};
