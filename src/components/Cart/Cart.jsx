
import React, { useEffect, useState } from "react";
import "./cart.css";
import CartCard from "./CartCard.jsx";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";

const readCart = () => {
  try {
    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];

    if (!Array.isArray(savedCart)) return [];

    return savedCart
      .filter((item) => item && item._id)
      .map((item) => ({
        ...item,
        quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
        price: Number(item.price) || 0,
      }));
  } catch (error) {
    console.error("Error al leer el carrito:", error);
    return [];
  }
};

const getFinalPrice = (product) => {
  const basePrice = Number(product.price) || 0;
  const discountRate = Number(product.discountRate) || 0;

  return product.ofer === true
    ? basePrice * (1 - discountRate / 100)
    : basePrice;
};

const formatPrice = (price) => {
  return `$${Number(price || 0).toLocaleString("es-AR", {
    maximumFractionDigits: 2,
  })}`;
};

const Cart = ({ cakes = [], cakesLoading = false }) => {
  const [cart, setCart] = useState(readCart);

  // Sincronizar los precios con los productos actuales del catálogo.
  useEffect(() => {
    if (cakesLoading || !Array.isArray(cakes) || cakes.length === 0) {
      return;
    }

    const productsById = new Map(
      cakes.map((product) => [String(product._id), product])
    );

    const updatedCart = cart.map((item) => {
      const currentProduct = productsById.get(String(item._id));

      // Si el producto ya no está en el catálogo, conservamos su información.
      if (!currentProduct) return item;

      return {
        ...item,
        name: currentProduct.name ?? item.name,
        image: currentProduct.image ?? item.image,
        description: currentProduct.description ?? item.description,
        basePrice: Number(currentProduct.price) || 0,
        price: getFinalPrice(currentProduct),
        ofer: currentProduct.ofer === true,
        discountRate: Number(currentProduct.discountRate) || 0,
      };
    });

    if (JSON.stringify(updatedCart) !== JSON.stringify(cart)) {
      setCart(updatedCart);
      localStorage.setItem("cart", JSON.stringify(updatedCart));
    }
  }, [cakes, cakesLoading, cart]);

  const calculateTotal = () => {
    return cart.reduce((total, item) => {
      return total + item.price * item.quantity;
    }, 0);
  };

  const updateCartQuantity = (itemId, newQuantity) => {
    const quantity = Math.floor(Number(newQuantity));

    if (!Number.isFinite(quantity)) return;

    const updatedCart =
      quantity <= 0
        ? cart.filter((item) => String(item._id) !== String(itemId))
        : cart.map((item) =>
            String(item._id) === String(itemId)
              ? { ...item, quantity }
              : item
          );

    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  const clearCart = () => {
    Swal.fire({
      title: '<p class="toast-title">¿Desea vaciar el carrito?</p>',
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, vaciar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#c90402",
      cancelButtonColor: "#74665e",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("cart");
        setCart([]);
      }
    });
  };

  const createWhatsAppMessage = () => {
    if (cart.length === 0) return;

    const productsList = cart.map((item) => {
      const subtotal = item.price * item.quantity;

      return `${item.quantity} - ${item.name} = ${formatPrice(subtotal)}`;
    });

    const message = `Hola Gisela, me gustaría realizar el siguiente pedido:\n\n${productsList.join(
      "\n"
    )}\n\n*Total: ${formatPrice(calculateTotal())}*`;

    const phoneNumber = "542267410091";
    const whatsappLink = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
      message
    )}`;

    window.open(whatsappLink, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="cart-page">
      <section className="cart-container">
        <header className="cart-header">
          <span className="cart-eyebrow">Tu selección</span>
          <h1 className="cart-title">Mi carrito</h1>
          <p className="cart-description">
            Revisá tus productos y prepará tu pedido.
          </p>
        </header>

        {cart.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-icon" aria-hidden="true">
              <span>🛒</span>
            </div>

            <h2>Tu carrito está vacío</h2>
            <p>
              Todavía no agregaste productos. Explorá nuestro catálogo y
              encontrá algo rico para disfrutar.
            </p>

            <Link to="/productos" className="add-products-empty-cart">
              Ver productos
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-table-wrapper">
              <table className="cart-table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Precio unitario</th>
                    <th>Cantidad</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>

                <tbody>
                  {cart.map((cake) => (
                    <CartCard
                      key={cake._id}
                      cake={cake}
                      updateCartQuantity={updateCartQuantity}
                      formatPrice={formatPrice}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <div className="cart-summary">
              <span>Total del pedido</span>
              <strong>{formatPrice(calculateTotal())}</strong>
            </div>

            <div className="cart-buttons-container">
              <Link to="/productos" className="add-products-button">
                Seguir comprando
              </Link>

              <div className="cart-primary-actions">
                <button
                  type="button"
                  onClick={clearCart}
                  className="clear-cart-button"
                >
                  Vaciar carrito
                </button>

                <button
                  type="button"
                  onClick={createWhatsAppMessage}
                  className="order-button"
                >
                  Realizar pedido por WhatsApp
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
};

export default Cart;
