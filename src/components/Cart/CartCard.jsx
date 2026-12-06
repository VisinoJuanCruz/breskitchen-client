import "./cartcard.css";
import Swal from "sweetalert2";

const CartCard = ({ cake, updateCartQuantity, formatPrice }) => {
  const quantity = Number(cake.quantity) || 1;
  const subtotal = Number(cake.price) * quantity;
  const hasDiscount =
    cake.ofer === true && Number(cake.basePrice) > Number(cake.price);

  const handleIncrease = () => updateCartQuantity(cake._id, quantity + 1);

  const handleDecrease = () => {
    if (quantity > 1) {
      updateCartQuantity(cake._id, quantity - 1);
      return;
    }

    Swal.fire({
      title: `<p class="toast-title">¿Desea eliminar "${cake.name}" del carrito?</p>`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#c90402",
      cancelButtonColor: "#74665e",
    }).then((result) => {
      if (result.isConfirmed) updateCartQuantity(cake._id, 0);
    });
  };

  return (
    <tr className={`cart-table-row ${cake.unavailable ? "is-unavailable" : ""}`}>
      <td className="cart-product-cell">
        {cake.image && (
          <img src={cake.image} alt={cake.name} className="cart-product-image" />
        )}
        <div className="cart-product-info">
          <strong>{cake.name}</strong>
          {hasDiscount && <span className="cart-offer-label">En oferta</span>}
          {cake.unavailable && (
            <span className="cart-unavailable-label">No disponible</span>
          )}
        </div>
      </td>

      <td className="cart-price-cell" data-label="Precio unitario">
        <div className="cart-price-content">
          <span>{formatPrice(cake.price)}</span>
          {hasDiscount && <del>{formatPrice(cake.basePrice)}</del>}
        </div>
      </td>

      <td className="cart-quantity-cell" data-label="Cantidad">
        <div className="cart-quantity-control">
          <button
            className="quantity-button"
            onClick={handleDecrease}
            type="button"
            aria-label={`Disminuir cantidad de ${cake.name}`}
          >
            −
          </button>
          <span className="cart-item-quantity">{quantity}</span>
          <button
            className="quantity-button"
            onClick={handleIncrease}
            type="button"
            aria-label={`Aumentar cantidad de ${cake.name}`}
          >
            +
          </button>
        </div>
      </td>

      <td className="cart-subtotal-cell" data-label="Subtotal">
        <strong>{formatPrice(subtotal)}</strong>
      </td>
    </tr>
  );
};

export default CartCard;
