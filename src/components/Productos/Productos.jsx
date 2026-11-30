
import React, { useMemo, useState } from "react";
import CakeCard from "../Cards/CakeCard.jsx";
import "./productos.css";

const Productos = ({
  isLoggedIn,
  cakes = [],
  loading = false,
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredCakes = useMemo(() => {
    return cakes.filter((cake) => {
      const searchableText = [
        cake.name,
        cake.description,
        cake.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    });
  }, [cakes, normalizedSearch]);

  const uniqueCategories = useMemo(() => {
    return [
      ...new Set(
        filteredCakes.map(
          (cake) => cake.category?.trim() || "sin categoria"
        )
      ),
    ].reverse();
  }, [filteredCakes]);

  const getCategoryTitle = (category) => {
    const title =
      category.charAt(0).toUpperCase() + category.slice(1);

    if (title.toLowerCase().endsWith("s")) return title;

    return title + (/[aeiouáéíóú]$/i.test(title) ? "s" : "es");
  };

  if (loading) {
    return (
      <div className="productos-container">
        <h2 className="productos-title">Nuestros Productos</h2>
        <p className="text-center">Cargando productos...</p>
      </div>
    );
  }

  return (
    <div className="productos-container">
      <h2 className="productos-title">Nuestros Productos</h2>

      <div className="search-input">
        <input
          type="text"
          placeholder="Buscar productos... 🔎"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>

      {filteredCakes.length === 0 ? (
        <h2 className="no-products-message">
          No se encontraron productos
        </h2>
      ) : (
        uniqueCategories.map((category) => {
          const categoryCakes = filteredCakes.filter(
            (cake) =>
              (cake.category?.trim() || "sin categoria") === category
          );

          return (
            <section key={category}>
              <h2 className="category-title">
                {getCategoryTitle(category)}
              </h2>

              <div className="productos-list-container">
                {categoryCakes.map((item) => (
                  <CakeCard
                    key={item._id}
                    item={item}
                    isLoggedIn={isLoggedIn}
                  />
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
};

export default Productos;
