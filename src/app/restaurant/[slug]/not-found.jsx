"use client";

import Square from "@/components/Square/Square";
import styles from "@/components/Square/Square.module.css";
import { useState, useEffect } from "react";

export const colors = ["#ff6b6b", "#4ecdc4", "#ffe66d", "#a29bfe", "#fd79a8"];

const TOTAL_CELLS = 90;
const MAX_ACTIVE_CELLS = 12; // hard difficulty cap, tune to taste

/**
 * Computes how many cells should be active based on score,
 * using a logarithmic growth curve that flattens out over time.
 *
 * @param {number} score - Current player score.
 * @returns {number} Number of cells to activate.
 */
function computeActiveCellCount(score) {
  const growthFactor = 2.5;
  const raw = 1 + growthFactor * Math.log(score + 1);
  return Math.min(MAX_ACTIVE_CELLS, Math.floor(raw));
}

/**
 * Computes the interval duration (ms) based on score, using an
 * exponential decay that flattens out (never goes below minTime).
 * This avoids the previous linear decrease, which dropped too fast
 * for a fixed number of hits regardless of how "hard" they were.
 *
 * @param {number} score - Current player score.
 * @returns {number} Interval duration in milliseconds.
 */
function computeTime(score) {
  const maxTime = 2000;
  const minTime = 300;
  const decayRate = 0.05; // smaller = slower decay, tune to taste

  // Exponential decay toward minTime, asymptotic like the cell count formula
  const raw = minTime + (maxTime - minTime) * Math.exp(-decayRate * score);
  return Math.round(raw);
}


/**
 * Picks N unique random indices among the grid cells.
 *
 * @param {number} count - How many unique indices to pick.
 * @returns {number[]} Array of unique cell indices.
 */
function pickRandomIds(count) {
  const ids = new Set();
  while (ids.size < count) {
    ids.add(Math.floor(Math.random() * TOTAL_CELLS));
  }
  return Array.from(ids);
}

/**
 * Custom 404 page with a reflex mini-game. Difficulty (speed and
 * number of simultaneously active cells) increases with score,
 * following a logarithmic curve for the cell count so the game
 * stays challenging but never becomes unplayable.
 *
 * @returns {JSX.Element} The rendered 404 page.
 */
export default function NotFound() {
  const [activeIds, setActiveIds] = useState([]);
  const [time, setTime] = useState(2000);
  const [color, setColor] = useState(colors[0]);
  const [score, setScore] = useState(0);

  const cells = Array.from({ length: TOTAL_CELLS }, (_, i) => i);

  /**
   * Called when an active cell is clicked. Increases score,
   * speeds up the timer, and picks a new set of active cells
   * (whose count depends on the new score) with a new color.
   */
 const handleHit = () => {
  setScore((score) => {
    const newScore = score + 1;
    setActiveIds(pickRandomIds(computeActiveCellCount(newScore)));
    setTime(computeTime(newScore)); // now purely a function of score, not of previous time
    return newScore;
  });
  setColor(colors[Math.floor(Math.random() * colors.length)]);
};

  useEffect(() => {
    const intervalId = setInterval(() => {
      setActiveIds(pickRandomIds(computeActiveCellCount(score)));
      setColor(colors[Math.floor(Math.random() * colors.length)]);
    }, time);

    return () => clearInterval(intervalId);
  }, [time, score]);

  return (
    <div className={styles.notFoundContainer}>
      <div className={styles.notFoundText}>
        <h1>404</h1>
        <p>Page non trouvée</p>
        <p>En attendant je vous laisse profiter de ce petit jeux pour vous détendre</p>
        <h2>Score : {score}</h2>
      </div>
      <div className={styles.gridDecor}>
        {cells.map((i) => (
          <Square
            key={i}
            id={i}
            activeIds={activeIds}
            color={color}
            onClick={handleHit}
          />
        ))}
      </div>
    </div>
  );
}