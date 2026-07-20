"use client";

import { useState, useEffect } from "react";
import styles from "./RestaurantCard.module.css";
import "@/app/styles.css";
import Link from "next/link";

/**
 * Displays a "New" badge if the restaurant is marked as new.
 * Kept as a top-level component (not nested inside RestaurantCard) so that
 * React treats it as a stable component across re-renders, avoiding
 * unnecessary unmount/remount cycles.
 *
 * @param {Object} props - Component props.
 * @param {boolean} props.isNew - Whether the restaurant should display the "New" badge.
 * @returns {JSX.Element} A "Nouveau" badge, or an empty fragment if isNew is false.
 */
const NewRestaurant = ({ isNew }) => {
  return <>{isNew ? <p>Nouveau</p> : null}</>;
};

/**
 * Favorite (heart) toggle button for a restaurant.
 * Persists the "liked" state in localStorage, keyed by the restaurant's name.
 *
 * NOTE: using the restaurant's name as the localStorage key assumes names
 * are unique. If two restaurants can share the same name, prefer using
 * restaurant.id instead to avoid state collisions between different cards.
 *
 * @param {Object} props - Component props.
 * @param {string} props.restauName - The restaurant name, used as the localStorage key.
 * @returns {JSX.Element} A button displaying a filled or empty heart icon.
 */
export const Favoris = ({ restauName }) => {
  // Default to false for SSR safety: localStorage doesn't exist on the server,
  // so we can't read the real value until the component mounts in the browser.
  const [liked, setLiked] = useState(false);

  /**
   * Toggles the "liked" state and syncs it with localStorage.
   * Uses the functional form of setLiked to avoid relying on a stale
   * `liked` value from the closure (important since this handler is
   * created once per render but may be called after state changes).
   *
   * @returns {void}
   */
  const handleClick = () => {
    setLiked((liked) => !liked);

    // BUG WATCH: `liked` here still refers to the value from the render
    // that created this closure, NOT the updated value from the line above.
    // This means the localStorage write is always one click "behind" the
    // actual displayed state. See explanation below the code block.
    if (liked) {
      localStorage.removeItem(restauName);
    } else {
      localStorage.setItem(restauName, "liked");
    }
  };

  useEffect(() => {
    // Runs only in the browser, after mount — safe to access localStorage here.
    // Synchronizes the initial "liked" state with whatever was persisted
    // during a previous session.
    setLiked(localStorage.getItem(restauName) === "liked");
  }, []);

  return (
    <button className={styles.heartButton} onClick={handleClick}>
      {liked ? (
        <img
          className={styles.heartIcon}
          src="/icons/IsLiked.svg"
          alt="heart for liked"
        />
      ) : (
        <img
          className={styles.heartIcon}
          src="/icons/NoLiked.svg"
          alt="heart for no liked"
        />
      )}
    </button>
  );
};

/**
 * Renders a single restaurant card: image, "new" badge, name, location,
 * and a favorite toggle button.
 *
 * @param {Object} props - Component props.
 * @param {Object} props.restaurant - The restaurant data object.
 * @param {string|number} props.restaurant.id - Unique identifier (used by the parent's `key`, not here).
 * @param {string} props.restaurant.name - Restaurant name.
 * @param {string} props.restaurant.location - Restaurant location.
 * @param {string} props.restaurant.image - URL of the restaurant's image.
 * @param {boolean} props.restaurant.isNew - Whether to show the "New" badge.
 * @returns {JSX.Element} The rendered restaurant card.
 */
const RestaurantCard = ({ restaurant }) => {
  return (
    <Link href={`/restaurant/${restaurant.slug}`} >
      <article className={styles.restaurantCard}>
        <div
          className={styles.cardImage}
          style={{ backgroundImage: `url(${restaurant.image})` }}
        >
          <NewRestaurant isNew={restaurant.isNew} />
        </div>

        <div className={styles.cardContent}>
          <div className={styles.cardInfo}>
            <h3 className={styles.cardTitle}>{restaurant.name}</h3>
            <p className={styles.cardLocation}>{restaurant.location}</p>
          </div>
          <div className={styles.cardHeart}>
            <Favoris restauName={restaurant.name} />
          </div>
        </div>
      </article>
    </Link>
  );
};

export default RestaurantCard;