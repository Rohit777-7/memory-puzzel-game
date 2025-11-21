import React, { useEffect, useState } from "react";
import "./App.css";

// Use your eight images from public folder
const IMAGES = [
  "/tile1.png",
  "/tile2.png",
  "/tile3.png",
  "/tile4.png",
  "/tile5.png",
  "/tile6.png",
  "/tile7.png",
  "/tile8.png",
];

// Shuffle function
function shuffle(array) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function App() {
  const [cards, setCards] = useState([]);
  const [first, setFirst] = useState(null);
  const [second, setSecond] = useState(null);
  const [disabled, setDisabled] = useState(false);
  const [moves, setMoves] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [timeElapsed, setTimeElapsed] = useState(0);

  // Start game on load
  useEffect(() => {
    startNewGame();
  }, []);

  // Timer
  useEffect(() => {
    let timer = null;
    if (startTime) {
      timer = setInterval(() => {
        setTimeElapsed(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [startTime]);

  // Match checking logic (FIXED dependency array)
  useEffect(() => {
    if (first && second) {
      setDisabled(true);

      if (first.img === second.img) {
        // Matched
        setCards((prev) =>
          prev.map((c) =>
            c.id === first.id || c.id === second.id
              ? { ...c, matched: true }
              : c
          )
        );
        resetTurn();
      } else {
        // Not matched → flip back
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === first.id || c.id === second.id
                ? { ...c, flipped: false }
                : c
            )
          );
          resetTurn();
        }, 800);
      }
    }
  }, [first, second]); // FIXED

  // Start new game
  function startNewGame() {
    const paired = [...IMAGES, ...IMAGES]; // duplicates for pair
    const prepared = paired.map((img, idx) => ({
      id: idx + "_" + Math.random().toString(36).substr(2, 5),
      img,
      matched: false,
      flipped: false,
    }));

    const shuffled = shuffle(prepared);
    setCards(shuffled);
    setFirst(null);
    setSecond(null);
    setDisabled(false);
    setMoves(0);
    setStartTime(Date.now());
    setTimeElapsed(0);
  }

  // Handle card click
  function handleClick(card) {
    if (disabled) return;
    if (card.flipped || card.matched) return;

    setCards((prev) =>
      prev.map((c) =>
        c.id === card.id ? { ...c, flipped: true } : c
      )
    );

    if (!first) {
      setFirst(card);
    } else {
      setSecond(card);
      setMoves((m) => m + 1);
    }
  }

  // Reset turn
  function resetTurn() {
    setFirst(null);
    setSecond(null);
    setDisabled(false);
  }

  const allMatched = cards.length > 0 && cards.every((c) => c.matched);

  return (
    <div className="app-root">
      <header>
        <h1>Memory Puzzle Game</h1>
        <div className="controls">
          <button onClick={startNewGame}>New Game</button>
          <div className="status">
            Moves: {moves} • Time: {Math.floor(timeElapsed / 60)}:
            {String(timeElapsed % 60).padStart(2, "0")}
          </div>
        </div>
      </header>

      <main>
        <div className="grid">
          {cards.map((card) => (
            <button
              key={card.id}
              className={`card ${card.flipped || card.matched ? "flipped" : ""}`}
              onClick={() => handleClick(card)}
            >
              <div className="inner">
                <div className="front" />
                <div className="back">
                  <img src={card.img} alt="tile" />
                </div>
              </div>
            </button>
          ))}
        </div>

        {allMatched && (
          <div className="win">
            <h2>🎉 You completed the game!</h2>
            <p>
              Moves: {moves} • Time:{" "}
              {Math.floor(timeElapsed / 60)}:
              {String(timeElapsed % 60).padStart(2, "0")}
            </p>
            <button onClick={startNewGame}>Play Again</button>
          </div>
        )}
      </main>
    </div>
  );
}
