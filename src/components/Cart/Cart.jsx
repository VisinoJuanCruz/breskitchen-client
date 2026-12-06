import { useEffect, useMemo, useState } from "react";
import "./cart.css";
import CartCard from "./CartCard.jsx";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";
import { buildWhatsAppUrl } from "../../config/business.js";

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

const formatPrice = (price) =>
  `$${Number(price || 0).toLocaleString("es-AR", {
    maximumFractionDigits: 2,
  })}`;

const getTodayDate = () => {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().split("T")[0];
};

const Cart = ({ cakes = [], cakesLoading = false, cakesError = "" }) => {
  const [cart, setCart] = useState(readCart);
  const [customerName, setCustomerName] = useState("");
  const [requestedDate, setRequestedDate] = useState("");
  const [deliveryType, setDeliveryType] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");

  // Actualizar precios y detectar productos que ya no están publicados.
  useEffect(() => {
    if (cakesLoading || cakesError) return;

    const productsById = new Map(
      cakes.map((product) => [String(product._id), product]),
    );

    const updatedCart = cart.map((item) => {
      const currentProduct = productsById.get(String(item._id));

      if (!currentProduct) {
        return { ...item, unavailable: true };
      }

      return {
        ...item,
        name: currentProduct.name ?? item.name,
        image: currentProduct.image ?? item.image,
        description: currentProduct.description ?? item.description,
        basePrice: Number(currentProduct.price) || 0,
        price: getFinalPrice(currentProduct),
        ofer: currentProduct.ofer === true,
        discountRate: Number(currentProduct.discountRate) || 0,
        unavailable: false,
      };
    });

    if (JSON.stringify(updatedCart) !== JSON.stringify(cart)) {
      setCart(updatedCart);
      localStorage.setItem("cart", JSON.stringify(updatedCart));
    }
  }, [cakes, cakesLoading, cakesError, cart]);

  const calculateTotal = () =>
    cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const unavailableProducts = useMemo(
    () => cart.filter((item) => item.unavailable),
    [cart],
  );

  const updateCartQuantity = (itemId, newQuantity) => {
    const quantity = Math.floor(Number(newQuantity));
    if (!Number.isFinite(quantity)) return;

    const updatedCart =
      quantity <= 0
        ? cart.filter((item) => String(item._id) !== String(itemId))
        : cart.map((item) =>
            String(item._id) === String(itemId)
              ? { ...item, quantity }
              : item,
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

  const createWhatsAppMessage = (event) => {
    event.preventDefault();
    if (cart.length === 0 || unavailableProducts.length > 0 || cakesError) return;

    const productsList = cart.map((item) => {
      const subtotal = item.price * item.quantity;
      return `• ${item.quantity} x ${item.name}: ${formatPrice(subtotal)}`;
    });

    const deliveryDescription =
      deliveryType === "delivery"
        ? `Entrega a domicilio\nDirección: ${deliveryAddress.trim()}`
        : "Retiro del pedido";

    const message = [
      "Hola Breskitchen, quiero realizar el siguiente pedido:",
      "",
      `Nombre: ${customerName.trim()}`,
      `Fecha solicitada: ${new Date(`${requestedDate}T00:00:00`).toLocaleDateString("es-AR")}` ,
      `Modalidad: ${deliveryDescription}`,
      "",
      "PRODUCTOS:",
      ...productsList,
      "",
      `Subtotal de productos (sin envío): ${formatPrice(calculateTotal())}` ,
      notes.trim() ? `\nObservaciones: ${notes.trim()}` : "",
      "",
      "Quedo a la espera de la confirmación del pedido, disponibilidad y costo de entrega si corresponde.",
    ]
      .filter(Boolean)
      .join("\n");

    window.open(buildWhatsAppUrl(message), "_blank", "noopener,noreferrer");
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
            {cakesError && (
              <div className="cart-alert cart-alert-warning" role="alert">
                No pudimos verificar los precios actuales del catálogo. Para
                evitar enviar información desactualizada, intentá recargar la
                página antes de continuar.
              </div>
            )}

            {unavailableProducts.length > 0 && (
              <div className="cart-alert cart-alert-warning" role="alert">
                Hay productos que ya no están disponibles en el catálogo.
                Eliminá esos productos del carrito para continuar con el pedido.
              </div>
            )}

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
              <span>Total de productos</span>
              <strong>{formatPrice(calculateTotal())}</strong>
            </div>

            <form className="cart-order-form" onSubmit={createWhatsAppMessage}>
              <div className="cart-order-form-heading">
                <span className="cart-eyebrow">Último paso</span>
                <h2>Datos para tu pedido</h2>
                <p>
                  Completá estos datos para preparar el mensaje de WhatsApp.
                  La fecha y la modalidad quedan sujetas a confirmación.
                </p>
              </div>

              <div className="cart-form-grid">
                <label className="cart-form-field">
                  <span>Tu nombre *</span>
                  <input
                    type="text"
                    name="customerName"
                    autoComplete="name"
                    maxLength={80}
                    placeholder="¿Cómo te llamás?"
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    required
                  />
                </label>

                <label className="cart-form-field">
                  <span>Fecha deseada *</span>
                  <input
                    type="date"
                    name="requestedDate"
                    min={getTodayDate()}
                    value={requestedDate}
                    onChange={(event) => setRequestedDate(event.target.value)}
                    required
                  />
                </label>

                <label className="cart-form-field">
                  <span>¿Cómo preferís recibirlo? *</span>
                  <select
                    name="deliveryType"
                    value={deliveryType}
                    onChange={(event) => setDeliveryType(event.target.value)}
                    required
                  >
                    <option value="">Seleccioná una opción</option>
                    <option value="pickup">Retiro</option>
                    <option value="delivery">Entrega a domicilio</option>
                  </select>
                </label>

                {deliveryType === "delivery" && (
                  <label className="cart-form-field cart-form-field-full">
                    <span>Dirección de entrega *</span>
                    <input
                      type="text"
                      name="deliveryAddress"
                      autoComplete="street-address"
                      maxLength={180}
                      placeholder="Calle, número, localidad y referencias"
                      value={deliveryAddress}
                      onChange={(event) => setDeliveryAddress(event.target.value)}
                      required
                    />
                  </label>
                )}

                <label className="cart-form-field cart-form-field-full">
                  <span>Observaciones (opcional)</span>
                  <textarea
                    name="notes"
                    rows="3"
                    maxLength={500}
                    placeholder="Por ejemplo: detalles del pedido o alguna consulta."
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                  />
                </label>
              </div>

              <div className="cart-order-disclaimer">
                El pedido se envía como solicitud. Breskitchen confirmará la
                disponibilidad, la fecha y los detalles de entrega por WhatsApp.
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
                    type="submit"
                    className="order-button"
                    disabled={
                      cakesLoading ||
                      Boolean(cakesError) ||
                      unavailableProducts.length > 0
                    }
                  >
                    <span>Enviar pedido por WhatsApp</span>
                  </button>
                </div>
              </div>
            </form>
          </>
        )}
      </section>
    </main>
  );
};

export default Cart;
