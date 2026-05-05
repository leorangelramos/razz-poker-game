# ♠️ Razz Poker Tournament AI

> A Poker tournament simulator (Razz / 7 Card Stud Low variant) running entirely in the browser, featuring AI-controlled opponents and real-time probability calculations.

[![Netlify Status](https://api.netlify.com/api/v1/badges/YOUR_BADGE_ID/deploy-status)](https://razz-poker-game.netlify.app/)
**Play Now:** [https://razz-poker-game.netlify.app/](https://razz-poker-game.netlify.app/)

## 🎯 Product Vision

**Razz Poker** was developed to fill a gap in the browser gaming market: the absence of serious "Lowball" poker variants. Unlike Texas Hold'em, Razz demands different mathematical strategies. This project offers a complete tournament experience with no login, no downloads, focusing entirely on fast decision-making.

### Experience Highlights

- **Progressive Tournament:** Structure of _blinds_ and _antes_ that increase over time, forcing action.
- **Immersive UX:** Modern "Glassmorphism" design, card physics, and visual betting feedback.
- **Responsive & PWA:** Works perfectly on Desktop and Mobile (auto-scaling) and is installable as a standalone app.

---

## 🛠️ Engineering & Architecture

The project follows an optimized monolithic architecture (conceptual Single File Component), using **Vanilla JavaScript (ES6+)** with no external dependencies to ensure maximum performance (60 FPS) and instant loading.

### 🧠 Artificial Intelligence (Bot Logic)

The game features 7 bots with distinct personalities (`ROCK`, `MANIAC`, `STANDARD`). The AI makes decisions based on:

1.  **Pot Odds:** Mathematical calculation of the return on investment of a bet.
2.  **Board Texture:** Analysis of opponents' exposed cards (Upcards) to identify strength or weakness.
3.  **Action Memory:** Adaptation based on the human player's fold frequency.

### 📊 Probability Engine (Monte Carlo)

One of the main technical features is the real-time equity calculator:

- **Algorithm:** Monte Carlo method.
- **Execution:** Every time a new card is dealt, the system runs **1,000 to 1,500 simulations** of complete hands in milliseconds.
- **Result:** Displays the exact percentage chance of the player winning against the estimated ranges of the opponents.

### 💻 Tech Stack

- **Core:** Pure JavaScript (State Management via global `gameState` object).
- **Rendering:** Direct DOM Manipulation for performance (avoiding Virtual DOM overhead).
- **Styling:** CSS3 Grid/Flexbox + CSS Variables (`:root`) for dynamic themes.
- **SEO/PWA:** Full Meta Tags, JSON-LD Schema, Service Workers, and Web App Manifest.

---

## 🃏 Razz Rules (Quick Summary)

For those only used to Hold'em:

1.  **Objective:** Make the **worst** possible hand (lowest value).
2.  **The Nuts (Invincible Hand):** A-2-3-4-5 (known as "The Wheel").
3.  **Structure:** 7 cards for each player (3 face down, 4 face up).
4.  **Flush/Straight:** Do not count against you.
5.  **Winner:** Whoever has the lowest combination of 5 cards wins the pot.

---

## 🚀 How to Run Locally (Important for PWA Testing)

To properly test the PWA installation functionality (`sw.js` and `manifest.json`), modern browsers require a **Secure Context** (HTTPS or `localhost`). Opening the `index.html` file directly via the `file://` protocol will block the Service Worker from registering and the install prompt will not appear.

Since the project has no build dependencies (Webpack/Vite), it is extremely simple to run using a local server:

1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/your-username/razz-poker.git](https://github.com/your-username/razz-poker.git)
    cd razz-poker
    ```
2.  **Execute using a local server:**
    Run the application using `npx serve` to simulate a proper environment:

    ```bash
    npx serve .
    ```

3.  **Access:** Open `http://localhost:3000` in your browser. The PWA install button should now appear dynamically if your browser supports it.

---

_Developed with a focus on Performance and Game Mathematics._
