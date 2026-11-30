
import React from "react";
import CakeCard from "../Cards/CakeCard.jsx";
import "./ofertas.css";

const Ofertas = ({
  isLoggedIn,
  cakes = [],
  loading = false,
}) => {
  const oferCakes = cakes.filter(
    (cake) => cake.ofer === true
  );

  return (
    <div className="ofertas-container">
      <h2 className="ofertas-title">
        Nuestros productos en oferta
      </h2>

      {loading ? (
        <p className="text-center">Cargando ofertas...</p>
      ) : oferCakes.length === 0 ? (
        <p className="text-center">
          Actualmente no hay productos en oferta.
        </p>
      ) : (
        <div className="ofertas-list-container">
          {oferCakes.map((item) => (
            <CakeCard
              key={item._id}
              item={item}
              isLoggedIn={isLoggedIn}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Ofertas;
