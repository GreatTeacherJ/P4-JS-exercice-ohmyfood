// NotFound.jsx
"use client";

import Square from "@/components/Square/Square";
import styles from "@/components/Square/Square.module.css";
import { useState, useEffect } from "react";

// Palette of vibrant colors used to highlight the active cell.
export const colors = ["#ff6b6b", "#4ecdc4", "#ffe66d", "#a29bfe", "#fd79a8"];

/**
 * Custom 404 page with a reflex mini-game: click the highlighted
 * cell before it moves to score points. Speeds up over time.
 *
 * @returns {JSX.Element} The rendered 404 page.
 */
export default function NotFound() {
  const [idCase, setIdCase] = useState(-1);
  const [time, setTime] = useState(2000);
  const [color, setColor] = useState(colors[0]);
  const [score, setScore] = useState(0);

  const cells = Array.from({ length: 90 }, (_, i) => i);

  /**
   * Called when the currently active cell is clicked.
   * Increments score, speeds up the game slightly, and
   * picks a new random active cell + color.
   */
  const handleClick = () => {
    setScore((s) => s + 1);
    setTime((t) => Math.max(t - 100, 300)); // never go below 300ms
    setIdCase(Math.floor(Math.random() * 90));
    setColor(colors[Math.floor(Math.random() * colors.length)]);
  };

  useEffect(() => {
    // Auto-moves the active cell even without a click,
    // so the game keeps going if the player misses.
    const intervalId = setInterval(() => {
      setIdCase(Math.floor(Math.random() * 90));
      setColor(colors[Math.floor(Math.random() * colors.length)]);
    }, time);

    return () => clearInterval(intervalId);
  }, [time]);

  return (
    <div className={styles.notFoundContainer}>
      <div className={styles.notFoundText}>
        <span className={styles.badge}>Erreur 404</span>
        <h1>Page introuvable</h1>
        <p>
          Cette page n'existe pas, mais en attendant, testez vos réflexes.
        </p>
        <div className={styles.scoreCard}>
          <span className={styles.scoreLabel}>Score</span>
          <span className={styles.scoreValue}>{score}</span>
        </div>
      </div>

      <div className={styles.gridDecor}>
        {cells.map((i) => (
          <Square
            key={i}
            id={i}
            idCase={idCase}
            color={color}
            onClick={handleClick }
          />
        ))}
      </div>
    </div>
  );
}