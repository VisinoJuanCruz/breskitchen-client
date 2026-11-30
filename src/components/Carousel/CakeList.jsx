import React, { useState, useEffect } from "react";
import CakeCard from "../Cards/CakeCard.jsx";
import Spinner from "react-bootstrap/Spinner";
import "./cakelist.css";

const CakeList = ({ cakes, isLoggedIn, loading = false }) => {
  const [startIndex, setStartIndex] = useState(0);
  const [visibleCards, setVisibleCards] = useState(4);

  useEffect(() => {
    const updateVisibleCards = () => {
      if (window.innerWidth < 450) {
        setVisibleCards(1);
      } else if (window.innerWidth < 768) {
        setVisibleCards(2);
      } else if (window.innerWidth < 992) {
        setVisibleCards(3);
      } else {
        setVisibleCards(4);
      }
    };

    updateVisibleCards();
    window.addEventListener("resize", updateVisibleCards);

    return () => {
      window.removeEventListener("resize", updateVisibleCards);
    };
  }, []);

  useEffect(() => {
    setStartIndex(0);
  }, [cakes]);

  const handleLoadMore = () => {
    setStartIndex((currentIndex) =>
      Math.min(currentIndex + visibleCards, cakes.length)
    );
  };

  if (loading) {
    return (
      <div className="cake-list__status" role="status">
        <Spinner animation="border" />
        <span className="visually-hidden">Cargando productos...</span>
      </div>
    );
  }

  if (!cakes?.length) {
    return <p className="cake-list__status">No hay productos para mostrar.</p>;
  }

  return (
    <div className="cake-list-container">
      <div className="cake-list">
        {cakes
          .slice(startIndex, startIndex + visibleCards)
          .map((item) => (
            <CakeCard
              key={item._id}
              item={item}
              isLoggedIn={isLoggedIn}
            />
          ))}
      </div>

      {startIndex + visibleCards < cakes.length && (
        <button
          className="load-more-button"
          onClick={handleLoadMore}
          type="button"
        >
          Mostrar más
        </button>
      )}
    </div>
  );
};

export default CakeList;