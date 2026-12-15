(function () {
  const style = document.createElement("style");

  style.textContent = `
    .sakura-petal {
      position: fixed;
      top: -30px;
      z-index: 9990;
      pointer-events: none;
      user-select: none;
      line-height: 1;
      animation: sakura-fall linear forwards;
    }

    @keyframes sakura-fall {
      0% {
        transform: translate(0, 0) rotate(0deg);
        opacity: 0;
      }

      10% {
        opacity: 0.9;
      }

      100% {
        transform: translate(var(--drift), 110vh) rotate(540deg);
        opacity: 0;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .sakura-petal {
        display: none !important;
      }
    }
  `;

  document.head.appendChild(style);

  const flowers = [
  "\uD83C\uDF38",
  "\u273F",
  "\u2740"
  ];

  function createPetal() {
    if (document.querySelectorAll(".sakura-petal").length >= 16) {
      return;
    }

    const petal = document.createElement("span");

    petal.className = "sakura-petal";
    petal.textContent =
      flowers[Math.floor(Math.random() * flowers.length)];

    petal.style.left = Math.random() * 100 + "vw";
    petal.style.fontSize = 12 + Math.random() * 12 + "px";
    petal.style.setProperty(
      "--drift",
      Math.random() * 160 - 80 + "px"
    );

    const duration = 8 + Math.random() * 7;

    petal.style.animationDuration = duration + "s";

    document.body.appendChild(petal);

    setTimeout(() => petal.remove(), duration * 1000);
  }

  createPetal();
  setInterval(createPetal, 900);
})();