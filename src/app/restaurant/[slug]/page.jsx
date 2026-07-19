import data from "@/data/restaurants.json";
import MenuItem from "@/components/MenuItem/MenuItem";
import { Favoris } from "@/components/RestaurantCard/RestaurandCard";
import "@/app/styles.css"; // Global CSS import, not a CSS module
import { notFound } from "next/navigation";

/**
 * Renders the detail page for a single restaurant, including its hero image,
 * favorite button, and full menu organized by dish category.
 *
 * @param {Object} props - Component props.
 * @param {Promise<{slug: string}>} props.params - Route params containing the restaurant slug.
 * @returns {JSX.Element} The rendered restaurant page.
 */
export default async function RestaurantPage({ params }) {
  const { slug } = await params;

  // Find the restaurant matching the current route slug
  const restaurant = data.restaurants.find((element) => element.slug === slug);

if(!restaurant){
     notFound()

  const menu = restaurant.menu;
  const category = Object.keys(menu);


}


  return (
    <>
      {/* Full-width hero image, negative margin trick handled in CSS via .heroImage */}
      <img
        src={restaurant.image}
        alt={`${restaurant.name} dish`} // Non-empty alt for accessibility
        className="heroImage"
      />

      <div className="mainWrapper">
        <div className="contentWrapper">
          {/* Restaurant name + favorite heart button, side by side */}
          <div className="restaurantHeader">
            <h1 className="restaurantName">{restaurant.name}</h1>
            <Favoris restauName={restaurant.name} />
          </div>

          <article>
            {category.map((typeDishName) => (
              <DishType
                key={typeDishName}
                dishType={typeDishName}
                listDish={menu[typeDishName]}
              />
            ))}
          </article>

          <button className="orderButton">Commander</button>
        </div>
      </div>
    </>
  );
}

/**
 * Renders one menu category (e.g. "entrees", "plats", "desserts")
 * as a titled section listing its dishes.
 *
 * @param {Object} props - Component props.
 * @param {string} props.dishType - The category name, used as section title.
 * @param {Array<Object>} props.listDish - Array of dish objects belonging to this category.
 * @returns {JSX.Element} The rendered category section.
 */
const DishType = ({ dishType, listDish }) => {
  return (
    <section className="menu">
      <h2 className="sectionTitle">{dishType}</h2>
      {listDish.map((dish, index) => (
        // index is used purely for staggered CSS animation delay (data-index),
        // not as React's reconciliation key — dish.name serves as the stable key
        <MenuItem key={dish.name} item={dish} index={index} />
      ))}
    </section>
  );
};