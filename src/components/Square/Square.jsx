// Square.jsx
"use client";

import styles from "@/components/Square/Square.module.css";
import clsx from "clsx";

/**
 * A single clickable cell in the reflex grid.
 * Purely presentational: lights up when it's the active cell,
 * and delegates the click handling entirely to the parent.
 *
 * @param {number} id - This cell's own index.
 * @param {number} idCase - Index of the currently active cell.
 * @param {string} color - Highlight color applied via CSS variable.
 * @param {Function} onClick - Callback fired on click.
 */
export default function Square({ id, idCase, color, onClick }) {
  const isActive = id === idCase;

  const handleClick = () =>{
if(isActive){onClick()}

  }

  return (
    <div
      className={clsx(styles.gridCell, isActive && styles.active)}
      style={isActive ? { "--cell-color": color } : undefined}
      onClick={handleClick}
    ></div>
  );
}

function teste (){


}