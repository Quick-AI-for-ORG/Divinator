class CrystalBall {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) {
      console.error(`Container with ID ${containerId} not found`);
      return;
    }

    this.createCrystalBall();
    this.setupAnimations();
  }

  createCrystalBall() {
    const svgNS = "http://www.w3.org/2000/svg";

    // Create SVG element
    this.svg = document.createElementNS(svgNS, "svg");
    this.svg.setAttribute("viewBox", "0 0 200 200");
    this.svg.setAttribute("class", "crystal-ball");

    // Create base/stand
    const stand = document.createElementNS(svgNS, "path");
    stand.setAttribute(
      "d",
      "M70,160 C70,180 130,180 130,160 L120,180 L80,180 Z"
    );
    stand.setAttribute("fill", "#4b2d83");
    stand.setAttribute("class", "crystal-stand");

    // Create outer glow
    const outerGlow = document.createElementNS(svgNS, "circle");
    outerGlow.setAttribute("cx", "100");
    outerGlow.setAttribute("cy", "90");
    outerGlow.setAttribute("r", "70");
    outerGlow.setAttribute("fill", "url(#outerGlowGradient)");
    outerGlow.setAttribute("class", "crystal-ball-glow");

    // Create ball
    const ball = document.createElementNS(svgNS, "circle");
    ball.setAttribute("cx", "100");
    ball.setAttribute("cy", "90");
    ball.setAttribute("r", "60");
    ball.setAttribute("fill", "url(#ballGradient)");
    ball.setAttribute("class", "crystal-ball-outer");

    // Create inner ball
    const innerBall = document.createElementNS(svgNS, "circle");
    innerBall.setAttribute("cx", "100");
    innerBall.setAttribute("cy", "90");
    innerBall.setAttribute("r", "45");
    innerBall.setAttribute("fill", "url(#innerBallGradient)");
    innerBall.setAttribute("class", "crystal-ball-inner");

    // Create shine effect
    const shine = document.createElementNS(svgNS, "circle");
    shine.setAttribute("cx", "80");
    shine.setAttribute("cy", "70");
    shine.setAttribute("r", "20");
    shine.setAttribute("fill", "url(#shineGradient)");
    shine.setAttribute("class", "crystal-ball-shine");

    // Create mist inside
    const mist = document.createElementNS(svgNS, "ellipse");
    mist.setAttribute("cx", "100");
    mist.setAttribute("cy", "100");
    mist.setAttribute("rx", "30");
    mist.setAttribute("ry", "15");
    mist.setAttribute("fill", "url(#mistGradient)");
    mist.setAttribute("class", "crystal-ball-mist");

    // Create gradients
    const defs = document.createElementNS(svgNS, "defs");

    // Outer glow gradient
    const outerGlowGradient = document.createElementNS(svgNS, "radialGradient");
    outerGlowGradient.setAttribute("id", "outerGlowGradient");
    outerGlowGradient.innerHTML = `
      <stop offset="60%" stop-color="rgba(123, 31, 162, 0)" />
      <stop offset="90%" stop-color="rgba(123, 31, 162, 0.3)" />
      <stop offset="100%" stop-color="rgba(123, 31, 162, 0)" />
    `;

    // Ball gradient
    const ballGradient = document.createElementNS(svgNS, "radialGradient");
    ballGradient.setAttribute("id", "ballGradient");
    ballGradient.innerHTML = `
      <stop offset="0%" stop-color="rgba(176, 132, 238, 0.8)" />
      <stop offset="80%" stop-color="rgba(123, 31, 162, 0.9)" />
      <stop offset="100%" stop-color="rgba(76, 29, 149, 1)" />
    `;

    // Inner ball gradient
    const innerBallGradient = document.createElementNS(svgNS, "radialGradient");
    innerBallGradient.setAttribute("id", "innerBallGradient");
    innerBallGradient.innerHTML = `
      <stop offset="0%" stop-color="rgba(186, 104, 200, 0.3)" />
      <stop offset="100%" stop-color="rgba(123, 31, 162, 0.4)" />
    `;

    // Shine gradient
    const shineGradient = document.createElementNS(svgNS, "radialGradient");
    shineGradient.setAttribute("id", "shineGradient");
    shineGradient.innerHTML = `
      <stop offset="0%" stop-color="rgba(255, 255, 255, 0.8)" />
      <stop offset="100%" stop-color="rgba(255, 255, 255, 0)" />
    `;

    // Mist gradient
    const mistGradient = document.createElementNS(svgNS, "radialGradient");
    mistGradient.setAttribute("id", "mistGradient");
    mistGradient.innerHTML = `
      <stop offset="0%" stop-color="rgba(255, 255, 255, 0.5)" />
      <stop offset="100%" stop-color="rgba(176, 132, 238, 0)" />
    `;

    // Add all gradients to defs
    defs.appendChild(outerGlowGradient);
    defs.appendChild(ballGradient);
    defs.appendChild(innerBallGradient);
    defs.appendChild(shineGradient);
    defs.appendChild(mistGradient);

    // Content container for question/text
    this.contentDiv = document.createElement("div");
    this.contentDiv.className = "crystal-ball-content";

    // Add everything to SVG
    this.svg.appendChild(defs);
    this.svg.appendChild(outerGlow);
    this.svg.appendChild(ball);
    this.svg.appendChild(innerBall);
    this.svg.appendChild(mist);
    this.svg.appendChild(shine);
    this.svg.appendChild(stand);

    // Add SVG to container
    this.container.appendChild(this.svg);
    this.container.appendChild(this.contentDiv);
  }

  setupAnimations() {
    // Add smoke effects
    const smokeBottom = document.createElement("div");
    smokeBottom.className = "smoke-effect bottom";
    this.container.appendChild(smokeBottom);

    // Add floating elements
    this.addFloatingElements();
  }

  addFloatingElements() {
    const symbols = ["✨", "🔮", "⭐", "🌟", "💫"];

    for (let i = 0; i < 10; i++) {
      const element = document.createElement("div");
      element.className = "floating-element";
      element.textContent = symbols[Math.floor(Math.random() * symbols.length)];

      // Random starting position
      const startX = Math.random() * 100 - 50;
      const startY = Math.random() * 100 - 50;

      // Random ending position
      const endX = Math.random() * 200 - 100;
      const endY = Math.random() * 200 - 100;

      element.style.setProperty("--start-x", `${startX}px`);
      element.style.setProperty("--start-y", `${startY}px`);
      element.style.setProperty("--end-x", `${endX}px`);
      element.style.setProperty("--end-y", `${endY}px`);

      // Random duration and delay
      element.style.animationDuration = `${5 + Math.random() * 10}s`;
      element.style.animationDelay = `${Math.random() * 5}s`;

      this.container.appendChild(element);
    }
  }

  setContent(text) {
    this.contentDiv.innerHTML = text;
    this.contentDiv.classList.add("active");
    setTimeout(() => {
      this.contentDiv.classList.remove("active");
    }, 500);
  }

  pulse() {
    this.svg.classList.add("pulse");
    setTimeout(() => {
      this.svg.classList.remove("pulse");
    }, 1000);
  }
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  // Check if the crystal ball container exists
  if (document.getElementById("crystal-ball-container")) {
    window.crystalBall = new CrystalBall("crystal-ball-container");
  }
});
