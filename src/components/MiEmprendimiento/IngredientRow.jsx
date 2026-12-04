
import React, { useState } from "react";
import Swal from "sweetalert2";
import IngredientNameEditor from "./IngredientNameEditor";
import IngredientPriceEditor from "./IngredientPriceEditor";
import {
  updateUnitPrice,
  updateName,
  remove,
} from "../../api/ingredient.api";

const formatPrice = (value) =>
  Number(value ?? 0).toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const unitLabels = {
  kg: "kg",
  g: "g",
  l: "l",
  ml: "ml",
  unidad: "un.",
};

function getStockStatus(stock, minStock) {
  if (stock <= 0) {
    return { type: "empty", label: "Agotado" };
  }

  if (minStock > 0 && stock <= minStock) {
    return { type: "low", label: "Stock bajo" };
  }

  return { type: "ok", label: "Disponible" };
}

export default function IngredientRow({
  ingredient,
  setIngredients,
  onEdit,
}) {
  const [editingName, setEditingName] = useState(false);
  const [editingPrice, setEditingPrice] = useState(false);
  const [editedName, setEditedName] = useState(ingredient.name);
  const [editedPrice, setEditedPrice] = useState(ingredient.unitPrice);

  const stock = Number(ingredient.stock ?? 0);
  const minStock = Number(ingredient.minStock ?? 0);
  const unit = unitLabels[ingredient.unit] || ingredient.unit || "kg";
  const status = getStockStatus(stock, minStock);

  const handleSaveName = async () => {
    const name = editedName.trim();

    if (!name) {
      await Swal.fire({
        icon: "warning",
        title: "Nombre inválido",
        text: "El nombre no puede estar vacío.",
        confirmButtonColor: "#c90402",
      });
      return;
    }

    try {
      const updatedIngredient = await updateName(ingredient._id, { name });

      setIngredients((previous) =>
        previous.map((item) =>
          item._id === updatedIngredient._id ? updatedIngredient : item
        )
      );

      setEditedName(updatedIngredient.name);
      setEditingName(false);
    } catch (error) {
      console.error("Error al actualizar el nombre:", error);
      await Swal.fire({
        icon: "error",
        title: "No se pudo actualizar",
        text: error.message || "Ocurrió un error al guardar el nombre.",
        confirmButtonColor: "#c90402",
      });
    }
  };

  const handleSavePrice = async () => {
    const price = Number(editedPrice);

    if (!Number.isFinite(price) || price < 0) {
      await Swal.fire({
        icon: "warning",
        title: "Precio inválido",
        text: "Ingresá un precio válido.",
        confirmButtonColor: "#c90402",
      });
      return;
    }

    try {
      const response = await updateUnitPrice(ingredient._id, {
        unitPrice: price,
      });

      const updatedIngredient = response.ingredient;

      setIngredients((previous) =>
        previous.map((item) =>
          item._id === updatedIngredient._id ? updatedIngredient : item
        )
      );

      setEditedPrice(updatedIngredient.unitPrice);
      setEditingPrice(false);
    } catch (error) {
      console.error("Error al actualizar el precio:", error);
      await Swal.fire({
        icon: "error",
        title: "No se pudo actualizar",
        text: error.message || "Ocurrió un error al guardar el precio.",
        confirmButtonColor: "#c90402",
      });
    }
  };

  const handleDeleteIngredient = async () => {
    const result = await Swal.fire({
      title: "¿Eliminar ingrediente?",
      text: `Vas a eliminar "${ingredient.name}". Esta acción no se puede deshacer.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#c90402",
      cancelButtonColor: "#74665e",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      await remove(ingredient._id);

      setIngredients((previous) =>
        previous.filter((item) => item._id !== ingredient._id)
      );

      await Swal.fire({
        icon: "success",
        title: "Ingrediente eliminado",
        timer: 1600,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error al eliminar el ingrediente:", error);
      await Swal.fire({
        icon: "error",
        title: "No se pudo eliminar",
        text: error.message || "Ocurrió un error al eliminar el ingrediente.",
        confirmButtonColor: "#c90402",
      });
    }
  };

  return (
    <tr className={`ingredients-table-row stock-${status.type}`}>
      <td className="ingredient-name-cell" data-label="Ingrediente">
        <div className="ingredient-name-content">
          <div className="ingredient-name-main">
            {editingName ? (
              <IngredientNameEditor
                value={editedName}
                setValue={setEditedName}
                onSave={handleSaveName}
              />
            ) : (
              <button
                type="button"
                className="ingredient-inline-name"
                onClick={() => setEditingName(true)}
                title="Editar nombre"
              >
                {ingredient.name}
                <span aria-hidden="true">✎</span>
              </button>
            )}
          </div>

          <div className="ingredient-mobile-status">
            <span className={`ingredient-status-badge ${status.type}`}>
              {status.label}
            </span>
          </div>

          {(ingredient.defaultBrand || ingredient.defaultSupplier) && (
            <small className="ingredient-secondary-info">
              {[ingredient.defaultBrand, ingredient.defaultSupplier]
                .filter(Boolean)
                .join(" · ")}
            </small>
          )}
        </div>
      </td>

      <td data-label="Stock disponible">
        <div className="ingredient-stock-value">
          <strong>{stock.toLocaleString("es-AR")}</strong>
          <span>{unit}</span>
          <span className={`ingredient-status-badge ${status.type}`}>
            {status.label}
          </span>
        </div>
      </td>

      <td data-label="Stock mínimo">
        <span className="ingredient-min-stock">
          {minStock.toLocaleString("es-AR")} {unit}
        </span>
      </td>

      <td data-label="Precio por unidad">
        {editingPrice ? (
          <IngredientPriceEditor
            value={editedPrice}
            setValue={setEditedPrice}
            onSave={handleSavePrice}
          />
        ) : (
          <button
            type="button"
            className="ingredient-inline-price"
            onClick={() => setEditingPrice(true)}
            title="Editar precio"
          >
            <span>$ {formatPrice(ingredient.unitPrice)}</span>
            <span aria-hidden="true">✎</span>
          </button>
        )}
      </td>

      <td className="ingredient-actions-cell" data-label="Acciones">
        <div className="ingredient-row-actions">
          <button
            type="button"
            className="ingredient-edit-button"
            onClick={() => onEdit(ingredient)}
          >
            Editar
          </button>

          <button
            type="button"
            className="ingredient-delete-icon-button"
            onClick={handleDeleteIngredient}
            aria-label={`Eliminar ${ingredient.name}`}
            title="Eliminar ingrediente"
          >
            ×
          </button>
        </div>
      </td>
    </tr>
  );
}
