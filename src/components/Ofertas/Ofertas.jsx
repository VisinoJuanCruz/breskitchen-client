
import React from "react";
import CakeCard from "../Cards/CakeCard.jsx";
import "./ofertas.css";

const Ofertas = ({
  isLoggedIn,
  cakes = [],
  loading = false,
}) => {
  const oferCakes = cakes.filter((cake) => cake.ofer === true);

  return (
    <main className="ofertas-container">
      <header className="ofertas-header">
        <span className="ofertas-eyebrow">Promociones especiales</span>

        <h1 className="ofertas-title">
          Nuestros productos en oferta
        </h1>

        <p className="ofertas-description">
          Encontrá tus favoritos y aprovechá nuestras promociones.
        </p>
      </header>

      {loading ? (
        <div className="ofertas-status">
          Cargando ofertas...
        </div>
      ) : oferCakes.length === 0 ? (
        <div className="ofertas-empty">
          <span className="ofertas-empty-icon" aria-hidden="true">
            %
          </span>

          <h2>Por ahora no hay ofertas disponibles</h2>

          <p>
            Estamos preparando nuevas promociones. Volvé a visitarnos pronto.
          </p>
        </div>
      ) : (
        <section className="ofertas-list-container">
          {oferCakes.map((item) => (
            <CakeCard
              key={item._id}
              item={item}
              isLoggedIn={isLoggedIn}
            />
          ))}
        </section>
      )}
    </main>
  );
};

export default Ofertas;
