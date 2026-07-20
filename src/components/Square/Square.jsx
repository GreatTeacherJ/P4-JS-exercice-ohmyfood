"use client";

import styles from "@/components/Square/Square.module.css";
import clsx from "clsx";
import { useState, useEffect } from "react";

/**
 * A single clickable cell in the reflex grid.
 * Checks its own presence in the activeIds array to know
 * if it's currently highlighted, and only forwards clicks
 * when active.
 *
 * @param {number} id - This cell's own index.
 * @param {number[]} activeIds - Array of currently active cell indices.
 * @param {string} color - Highlight color applied via CSS variable.
 * @param {Function} onClick - Callback fired only when this cell is active.
 */
export default function Square({ id, activeIds, color, onClick }) {
  // includes() is O(n) here, but n stays small (<= 12 by design),
  // so this is negligible compared to a Set lookup for this scale.
  //const isActive = activeIds.includes(id);

const [isActive, setActiceCase] = useState(activeIds.includes(id))

useEffect(() => {  setActiceCase(activeIds.includes(id))

  
})


  const handleClick = () => {
    if (isActive){ 
      onClick();
    setActiceCase(false)
  }
  };

  return (
    <div
      className={clsx(styles.gridCell, isActive && styles.active)}
      style={isActive ? { "--cell-color": color } : undefined}
      onClick={handleClick}
    ></div>
  );
}