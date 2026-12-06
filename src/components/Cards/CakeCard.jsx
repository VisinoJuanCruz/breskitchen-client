import React from "react";
import { Link } from "react-router-dom";
import "./cakecard.css";
import Swal from "sweetalert2";

const formatPrice = (value) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function CakeCard({ item, isAdmin = false }) {
  const basePrice = Number(item?.price) || 0;
  const discountRate = Math.min(
    100,
    Math.max(0, Number(item?.discountRate) || 0)
  );
  const isOnSale = item?.ofer === true && discountRate > 0;
  const finalPrice = isOnSale
    ? basePrice * (1 - discountRate / 100)
    : basePrice;

  const addToCart = () => {
    if (!item?._id) {
      console.error("No se puede agregar un producto sin ID.");
      return;
    }

    let cart = [];

    try {
      cart = JSON.parse(localStorage.getItem("cart")) || [];
      if (!Array.isArray(cart)) cart = [];
    } catch (error) {
      console.error("Error al leer el carrito:", error);
      cart = [];
    }

    const existingItemIndex = cart.findIndex(
      (cartItem) => String(cartItem._id) === String(item._id)
    );

    const newItem = {
      _id: String(item._id),
      name: item.name,
      price: finalPrice,
      basePrice,
      image: item.image,
      description: item.description,
      ofer: item.ofer === true,
      discountRate,
      quantity: 1,
    };

    if (existingItemIndex !== -1) {
      cart[existingItemIndex] = {
        ...cart[existingItemIndex],
        ...newItem,
        quantity: (Number(cart[existingItemIndex].quantity) || 0) + 1,
      };
    } else {
      cart.push(newItem);
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    const Toast = Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 2600,
      timerProgressBar: true,
    });

    Toast.fire({
      icon: "success",
      title: "Producto agregado al carrito",
    });
  };

  return (
    <article className="product-card">
      <div className="product-card__media">
        {isOnSale && (
          <span className="product-card__sale-badge">
            {`-${Math.round(discountRate)}%`}
          </span>
        )}
        {item?.outstanding && !isOnSale && (
          <span className="product-card__featured-badge">Destacado</span>
        )}
        {item?.image ? (
          <img
            src={item.image}
            className="product-card__image"
            alt={item.name || "Producto de Breskitchen"}
            loading="lazy"
          />
        ) : (
          <div className="product-card__image-placeholder" role="img" aria-label="Imagen no disponible">
            <span>Breskitchen</span>
            <small>Imagen próximamente</small>
          </div>
        )}
      </div>

      <div className="product-card__body">
        <h3 className="product-card__title">{item?.name}</h3>

        {item?.description && (
          <p className="product-card__description">{item.description}</p>
        )}

        <div className="product-card__pricing">
          {isOnSale ? (
            <>
              <span className="product-card__old-price">
                {formatPrice(basePrice)}
              </span>
              <strong className="product-card__price product-card__price--sale">
                {formatPrice(finalPrice)}
              </strong>
            </>
          ) : (
            <strong className="product-card__price">
              {formatPrice(basePrice)}
            </strong>
          )}
        </div>
      </div>

      <div className="product-card__actions">
        {isAdmin ? (
          <Link
            to={`/editar-receta/${item._id}`}
            className="product-card__edit-button"
          >
            Editar receta
          </Link>
        ) : (
          <button
            className="add-cart-btn"
            onClick={addToCart}
            type="button"
          >
            Añadir al carrito
          </button>
        )}
      </div>
    </article>
  );
}
