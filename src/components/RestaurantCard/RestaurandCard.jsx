"use client";

import data from "../../data/restaurants.json";
import { useState, useEffect } from "react";
import styles from "./RestaurantCard.module.css";
import "@/app/styles.css";

const restaurants = data.restaurants;

const RestaurantCard = () => {
  const NewRestaurant = (isNew) => {
    return <>{isNew ? <p>Nouveau</p> : null}</>;
  };

  const Favoris = ({ restauName }) => {
    const [liked, setLiked] = useState(false); // valeur par défaut neutre pour le SSR

    const handleClick = () => {
      setLiked((liked) => !liked);

      if (liked) {
        localStorage.removeItem(restauName);
      } else {
        localStorage.setItem(restauName, "liked");
      }
    };

    useEffect(() => {
      // Runs only in the browser, after mount — safe to access localStorage here
      setLiked(localStorage.getItem(restauName) === "liked");
    }, []);

    return (
      <button className={styles.heartButton} onClick={handleClick}>
        {liked ? (
          <img className={styles.heartIcon} src="icons/IsLiked.svg" alt="heart for no liked" />
        ) : (
          <img className={styles.heartIcon} src="icons/NoLiked.svg" alt="heart for no liked" />
        )}
      </button>
    );
  };

  return (
    <>
      {restaurants.map((restaurant) => (
        <article className={styles.restaurantCard} key={restaurant.id}>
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
      ))}
    </>
  );
};

export default RestaurantCard;
