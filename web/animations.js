/**
 * Divinator Animations
 * Enhanced effects for a more magical experience
 */

document.addEventListener("DOMContentLoaded", function () {
  console.log("✨ Enhanced Divinator animations initialized!");
  createMagicStars();
  addPulseEffect();
  setupButtonEffects();
  initializeParticleBackground();
});

/**
 * Creates twinkling stars in the background with enhanced effects
 */
function createMagicStars() {
  const container = document.createElement("div");
  container.className = "magic-stars";
  document.body.appendChild(container);

  // Create multiple stars with random positions and enhanced properties
  for (let i = 0; i < 80; i++) {
    setTimeout(() => {
      const star = document.createElement("div");
      star.className = "magic-star";

      // Random position
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;

      // Random size
      const size = 2 + Math.random() * 8;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;

      // Random delay and duration
      const delay = Math.random() * 15;
      const duration = 5 + Math.random() * 20;
      star.style.animation = `twinkle ${duration}s ${delay}s infinite`;

      // Enhanced colors with more variety
      const colorChoices = [
        "hsl(260, 80%, 70%)", // Purple
        "hsl(220, 80%, 70%)", // Blue
        "hsl(180, 80%, 70%)", // Teal
        "hsl(300, 80%, 70%)", // Pink
        "hsl(42, 100%, 70%)", // Gold
      ];
      star.style.backgroundColor =
        colorChoices[Math.floor(Math.random() * colorChoices.length)];

      // Random glow effect
      star.style.boxShadow = `0 0 ${3 + Math.random() * 8}px ${
        star.style.backgroundColor
      }`;

      container.appendChild(star);
    }, i * 80); // Stagger the creation for a more natural effect
  }
}

/**
 * Creates an advanced particle background
 */
function initializeParticleBackground() {
  const particleContainer = document.createElement("div");
  particleContainer.className = "particle-background";
  document.body.appendChild(particleContainer);

  // Create particles
  for (let i = 0; i < 30; i++) {
    const particle = document.createElement("div");
    particle.className = "particle";

    // Random size (smaller than stars)
    const size = 1 + Math.random() * 3;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;

    // Start positions
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${Math.random() * 100}%`;

    // Set varying opacities
    particle.style.opacity = 0.1 + Math.random() * 0.4;

    // Random movement animation
    const duration = 20 + Math.random() * 40;
    const delay = Math.random() * 20;
    particle.style.animation = `float-around ${duration}s ${delay}s infinite linear`;

    particleContainer.appendChild(particle);
  }
}

/**
 * Adds enhanced pulse and glow effects to key elements
 */
function addPulseEffect() {
  // Add enhanced header effects
  const header = document.querySelector("header h1");
  if (header) {
    header.classList.add("magical-text");

    // Add magical symbol decorations around the header
    const symbols = ["✨", "🔮", "⭐", "✦", "⚡"];
    for (let i = 0; i < 5; i++) {
      const symbol = document.createElement("span");
      symbol.className = "magical-symbol";
      symbol.textContent = symbols[i % symbols.length];

      // Position randomly around the header
      const angle = (i / 5) * Math.PI * 2;
      const distance = 80 + Math.random() * 50;
      symbol.style.left = `calc(50% + ${Math.cos(angle) * distance}px)`;
      symbol.style.top = `${(Math.sin(angle) * distance) / 2 + 50}px`;

      // Random animation delay
      symbol.style.animationDelay = `${i * 0.7}s`;

      header.parentNode.appendChild(symbol);
    }
  }

  // Add enhanced floating animation to category cards
  const cards = document.querySelectorAll(".category-card, .mode-card");
  cards.forEach((card, index) => {
    card.style.animationDelay = `${index * 0.2}s`;
    card.classList.add("float-in");

    // Add glow effect on hover
    card.addEventListener("mouseenter", () => {
      addGlowEffect(card);
    });

    card.addEventListener("mouseleave", () => {
      removeGlowEffect(card);
    });
  });
}

/**
 * Adds a magical glow effect to an element
 */
function addGlowEffect(element) {
  const glow = document.createElement("div");
  glow.className = "magical-glow";
  element.appendChild(glow);

  setTimeout(() => {
    glow.style.opacity = "1";
    glow.style.transform = "scale(1.1)";
  }, 10);
}

/**
 * Removes the glow effect
 */
function removeGlowEffect(element) {
  const glow = element.querySelector(".magical-glow");
  if (glow) {
    glow.style.opacity = "0";
    glow.style.transform = "scale(0.9)";
    setTimeout(() => {
      glow.remove();
    }, 300);
  }
}

/**
 * Creates an enhanced confetti explosion effect
 */
function createConfettiExplosion(targetElement, particles = 100) {
  const container = document.createElement("div");
  container.className = "confetti-container";
  document.body.appendChild(container);

  const rect = targetElement.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  // Create confetti particles with enhanced variety
  for (let i = 0; i < particles; i++) {
    const confetti = document.createElement("div");
    confetti.className = "confetti";

    // Random size with more variety
    const size = 5 + Math.random() * 12;
    confetti.style.width = `${size}px`;
    confetti.style.height = `${size}px`;

    // Random position around the center
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 30;
    confetti.style.left = `${centerX + Math.cos(angle) * distance}px`;
    confetti.style.top = `${centerY + Math.sin(angle) * distance}px`;

    // Enhanced color palette
    const colors = [
      "var(--primary)",
      "var(--secondary)",
      "#ff4081",
      "#ffd54f",
      "#4caf50",
      "#2196f3",
      "#e040fb",
      "#ff9800",
      "#ffeb3b",
      "#00bcd4",
    ];
    const color = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.backgroundColor = color;

    // Add glow effect to some confetti
    if (Math.random() > 0.6) {
      confetti.style.boxShadow = `0 0 6px ${color}`;
    }

    // Random shape with more variety
    const shapes = ["circle", "square", "triangle", "star", "heart"];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];

    if (shape === "circle") {
      confetti.style.borderRadius = "50%";
    } else if (shape === "triangle") {
      confetti.style.width = "0";
      confetti.style.height = "0";
      confetti.style.backgroundColor = "transparent";
      confetti.style.borderLeft = `${size / 2}px solid transparent`;
      confetti.style.borderRight = `${size / 2}px solid transparent`;
      confetti.style.borderBottom = `${size}px solid ${color}`;
    } else if (shape === "star") {
      confetti.style.clipPath =
        "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)";
    } else if (shape === "heart") {
      confetti.style.backgroundColor = "transparent";
      confetti.style.boxShadow = "none";
      confetti.innerHTML = "❤️";
      confetti.style.fontSize = `${size}px`;
      confetti.style.display = "flex";
      confetti.style.alignItems = "center";
      confetti.style.justifyContent = "center";
    }

    // Enhanced animation with more randomness
    const duration = 1 + Math.random() * 3;
    const xDistance = (Math.random() - 0.5) * window.innerWidth * 0.8;
    const yDistance = window.innerHeight * 0.7 + Math.random() * 100;
    confetti.style.animation = `confetti-fall ${duration}s forwards cubic-bezier(0.1, 0.8, 0.3, 1)`;
    confetti.style.transform = `translate(${xDistance}px, ${yDistance}px) rotate(${
      Math.random() * 720
    }deg)`;

    container.appendChild(confetti);
  }

  // Add a radial burst effect
  const burst = document.createElement("div");
  burst.className = "confetti-burst";
  burst.style.left = `${centerX}px`;
  burst.style.top = `${centerY}px`;
  container.appendChild(burst);

  // Remove container after animations complete
  setTimeout(() => {
    container.remove();
  }, 4000);
}

/**
 * Setup interactive button effects with enhanced animations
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

      ripple.style.width = ripple.style.height = `${size * 2}px`;
      ripple.style.left = `${e.clientX - rect.left - size}px`;
      ripple.style.top = `${e.clientY - rect.top - size}px`;

      this.appendChild(ripple);

      setTimeout(() => {
        ripple.remove();
      }, 600);
    });

    // Add hover glow effect
    button.addEventListener("mouseenter", () => {
      button.classList.add("button-glow");
    });

    button.addEventListener("mouseleave", () => {
      button.classList.remove("button-glow");
    });
  });

  // Special effect for correct guess button
  const correctButton = document.getElementById("correct-guess");
  if (correctButton) {
    correctButton.addEventListener("click", function () {
      createConfettiExplosion(this, 150);
      document.body.classList.add("celebration");

      // Add the enhanced tada animation to the result container
      const resultContainer = document.querySelector(".result-container");
      if (resultContainer) {
        resultContainer.classList.add("super-tada");
      }

      // Play celebration sound if available
      const audio = new Audio("./sounds/success.mp3");
      audio.volume = 0.5;
      audio.play().catch((err) => console.log("Audio not available"));

      // Create a magical glow around the screen
      const screenGlow = document.createElement("div");
      screenGlow.className = "screen-glow";
      document.body.appendChild(screenGlow);

      setTimeout(() => {
        screenGlow.style.opacity = "0";
        setTimeout(() => {
          screenGlow.remove();
        }, 1000);
      }, 3000);
    });
  }

  // Enhanced shake effect for wrong guess button
  const wrongButton = document.getElementById("wrong-guess");
  if (wrongButton) {
    wrongButton.addEventListener("click", function () {
      const resultContainer = document.querySelector(".result-container");
      if (resultContainer) {
        resultContainer.classList.add("enhanced-shake");
        setTimeout(() => {
          resultContainer.classList.remove("enhanced-shake");
        }, 800);

        // Add a flash effect
        const flash = document.createElement("div");
        flash.className = "error-flash";
        resultContainer.appendChild(flash);

        setTimeout(() => {
          flash.remove();
        }, 600);
      }
    });
  }
}

/**
 * Apply enhanced typing animation to text
 */
function typeText(element, text, speed = 35) {
  let i = 0;
  element.textContent = "";
  element.classList.add("typing-cursor");

  function type() {
    if (i < text.length) {
      element.textContent += text.charAt(i);
      i++;

      // Add randomized delay for more natural typing
      const randomDelay = speed * (0.5 + Math.random());
      setTimeout(type, randomDelay);
    } else {
      // Keep cursor blinking for a bit after typing finishes
      setTimeout(() => {
        element.classList.remove("typing-cursor");
      }, 1500);
    }
  }

  type();
}

/**
 * Creates an enhanced floating bubble effect for AI thinking
 */
function createThinkingBubbles(container) {
  // Clear existing bubbles
  const existingBubbles = container.querySelectorAll(".thinking-bubble");
  existingBubbles.forEach((bubble) => bubble.remove());

  // Create container for bubbles
  const bubbleContainer = document.createElement("div");
  bubbleContainer.className = "thinking-bubbles-container";
  container.appendChild(bubbleContainer);

  // Create new enhanced bubbles
  for (let i = 0; i < 8; i++) {
    const bubble = document.createElement("div");
    bubble.className = "thinking-bubble";

    // Random size with more variety
    const size = 4 + Math.random() * 12;
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;

    // Random position within container with more spread
    bubble.style.left = `${5 + i * 10 + Math.random() * 10}px`;
    bubble.style.bottom = "0";

    // Random animation delay
    bubble.style.animationDelay = `${i * 0.12}s`;

    // Glowing effect
    bubble.style.boxShadow = "0 0 5px var(--primary)";

    // Random opacity
    bubble.style.opacity = 0.6 + Math.random() * 0.4;

    bubbleContainer.appendChild(bubble);
  }

  // Add magical sparkles
  for (let i = 0; i < 5; i++) {
    const sparkle = document.createElement("div");
    sparkle.className = "thinking-sparkle";
    sparkle.textContent = "✨";
    sparkle.style.left = `${Math.random() * 100}%`;
    sparkle.style.top = `${Math.random() * 100}%`;
    sparkle.style.animationDelay = `${i * 0.3}s`;
    bubbleContainer.appendChild(sparkle);
  }
}

// Export functions for use in other scripts
window.DivinatorAnimations = {
  createConfettiExplosion,
  typeText,
  createThinkingBubbles,
  addGlowEffect,
  removeGlowEffect,
};
