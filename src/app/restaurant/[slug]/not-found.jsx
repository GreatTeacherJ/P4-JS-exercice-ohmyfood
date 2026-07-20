"use client";

import Square from "@/components/Square/Square";
import styles from "@/components/Square/Square.module.css";
import { useState, useEffect, useRef } from "react";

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
 * Computes the interval duration (ms) based on score, using a hyperbolic
 * decay curve. Starts at START_TIME, asymptotically approaches MIN_TIME.
 *
 * @param {number} score - Current player score.
 * @returns {number} Interval duration in milliseconds.
 */
function computeTime(score) {
  const START_TIME = 1500;
  const MIN_TIME = 300;
  const k = 0.05; // at score = 10, time is halfway between START_TIME and MIN_TIME
  return MIN_TIME + (START_TIME - MIN_TIME) / (1 + k * score);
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
  // --- Reactive state: each of these triggers a re-render when changed ---
  const [activeIds, setActiveIds] = useState([]); // ids of currently clickable cells
  const [time, setTime] = useState(2000);         // current interval duration (ms)
  const [color, setColor] = useState(colors[0]);  // current color for active cells
  const [score, setScore] = useState(0);          // player score, displayed in the UI

  // --- Non-reactive mirror of `score`, used ONLY inside the interval callback ---
  // Why we need this: the setInterval below is created inside a useEffect that
  // only re-runs when `time` changes (see the `[time]` dependency array further
  // down). If the interval's callback read `score` directly, it would capture
  // whatever `score` was AT THE MOMENT the effect last ran — and stay frozen at
  // that value until `time` changes again, even though `score` keeps updating
  // in the background. That's a classic React "stale closure" bug.
  //
  // A ref sidesteps this: `scoreRef` is a plain mutable object ({ current: ... })
  // that React keeps stable across renders. Mutating `.current` does NOT trigger
  // a re-render and does NOT recreate the interval — but reading `.current`
  // INSIDE the callback (at execution time, not at creation time) always gives
  // us the latest value, because we're not relying on closure capture anymore.
  const scoreRef = useRef(score);

  const cells = Array.from({ length: TOTAL_CELLS }, (_, i) => i);

  // Keep scoreRef in sync with the score state on every score change.
  // This effect has ONE job only: mirror `score` into `scoreRef.current`.
  // It never touches the timer, so it never causes the interval to restart.
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  /**
   * Called when an active cell is clicked. Increases score and picks a
   * new color immediately, without waiting for the next interval tick.
   * Grid regeneration (new active cells, new speed) is left entirely to
   * the interval effect below, to avoid double-triggering it from two
   * places at once.
   */
  const handleClick = (idClicked) => {
    // Only remove the clicked id from the active set — no full
    // regeneration here, that's the interval's responsibility.
    setActiveIds((prev) => prev.filter((activeId) => activeId !== idClicked));

    // Functional update: we use the previous score (not the `score`
    // variable from the outer scope) to avoid any risk of stale value,
    // since setState updates can be batched/deferred by React.
    setScore((prevScore) => prevScore + 1);

    setColor(colors[Math.floor(Math.random() * colors.length)]);
  };

  // --- The game loop: one interval, recreated only when `time` changes ---
  useEffect(() => {
    const intervalId = setInterval(() => {
      // Read the LATEST score via the ref, not via the `score` variable
      // captured by this closure (which would be stale here, since this
      // effect doesn't re-run on every score change — only on `time` change).
      const currentScore = scoreRef.current;

      setActiveIds(pickRandomIds(computeActiveCellCount(currentScore)));
      setColor(colors[Math.floor(Math.random() * colors.length)]);

      // Using `currentScore` here too (not `score`) is what fixes the bug
      // we had before: previously this line read the stale `score` from
      // the closure, so the difficulty curve would freeze between two
      // `time` changes instead of updating every tick.
      setTime(computeTime(currentScore));
    }, time);

    // Cleanup: clear the OLD interval before a new one is created (or when
    // the component unmounts). Without this, every time `time` changes
    // we'd stack up a new interval on top of the old one instead of
    // replacing it — multiple timers running in parallel, all increasingly
    // out of sync. This is the standard cleanup pattern for any effect
    // that sets up a subscription/timer/listener.
    return () => clearInterval(intervalId);
  }, [time]); // re-run ONLY when `time` changes, i.e. rarely, not on every score update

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
            onClick={handleClick}
          />
        ))}
      </div>
    </div>
  );
}