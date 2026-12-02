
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

  const groupedCakes = useMemo(() => {
    const groups = new Map();

    cakes.forEach((cake) => {
      const category = cake.category?.trim() || "sin categoria";

      const searchableText = [
        cake.name,
        cake.description,
        category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      if (!searchableText.includes(normalizedSearch)) return;

      if (!groups.has(category)) {
        groups.set(category, []);
      }

      groups.get(category).push(cake);
    });

    return Array.from(groups.entries()).reverse();
  }, [cakes, normalizedSearch]);

  const getCategoryTitle = (category) => {
    const title =
      category.charAt(0).toUpperCase() + category.slice(1);

    if (title.toLowerCase().endsWith("s")) return title;

    return title + (/[aeiouáéíóú]$/i.test(title) ? "s" : "es");
  };

  if (loading) {
    return (
      <main className="productos-container">
        <h1 className="productos-title">Nuestros productos</h1>
        <p className="productos-status">Cargando productos...</p>
      </main>
    );
  }

  return (
    <main className="productos-container">
      <header className="productos-header">
        <span className="productos-eyebrow">Breskitchen</span>

        <h1 className="productos-title">Nuestros productos</h1>

        <p className="productos-description">
          Descubrí nuestras preparaciones y encontrá algo rico para disfrutar.
        </p>
      </header>

      <div className="productos-search">
        <span className="productos-search-icon" aria-hidden="true">
          ⌕
        </span>

        <input
          type="search"
          placeholder="Buscar por producto o categoría..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          aria-label="Buscar productos"
        />

        {searchTerm && (
          <button
            type="button"
            className="productos-search-clear"
            onClick={() => setSearchTerm("")}
            aria-label="Limpiar búsqueda"
          >
            ×
          </button>
        )}
      </div>

      {groupedCakes.length === 0 ? (
        <div className="productos-empty">
          <span className="productos-empty-icon" aria-hidden="true">
            ♡
          </span>

          <h2>No encontramos productos</h2>

          <p>
            Probá con otro nombre o categoría.
          </p>

          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
            >
              Ver todos los productos
            </button>
          )}
        </div>
      ) : (
        <div className="productos-categories">
          {groupedCakes.map(([category, categoryCakes]) => (
            <section
              className="productos-category"
              key={category}
            >
              <div className="productos-category-heading">
                <h2 className="category-title">
                  {getCategoryTitle(category)}
                </h2>

                <span className="productos-category-count">
                  {categoryCakes.length}{" "}
                  {categoryCakes.length === 1 ? "producto" : "productos"}
                </span>
              </div>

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
          ))}
        </div>
      )}
    </main>
  );
};

export default Productos;
