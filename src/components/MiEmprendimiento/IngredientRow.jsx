import React, { useState } from "react";
import Swal from "sweetalert2";
import IngredientNameEditor from "./IngredientNameEditor";
import IngredientPriceEditor from "./IngredientPriceEditor";
import { updateUnitPrice, updateName } from "../../api/ingredient.api";

const formatPrice = (value) =>
  Number(value ?? 0).toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const unitLabels = { kg: "kg", g: "g", l: "l", ml: "ml", unidad: "un." };

function getStockStatus(stock, minStock) {
  if (stock <= 0) return { type: "empty", label: "Agotado" };
  if (minStock > 0 && stock <= minStock) return { type: "low", label: "Stock bajo" };
  return { type: "ok", label: "Disponible" };
}

export default function IngredientRow({ ingredient, setIngredients, onEdit }) {
  const [editingName, setEditingName] = useState(false);
  const [editingPrice, setEditingPrice] = useState(false);
  const [editedName, setEditedName] = useState(ingredient.name);
  const [editedPrice, setEditedPrice] = useState(ingredient.unitPrice);

  const stock = Number(ingredient.stock ?? 0);
  const minStock = Number(ingredient.minStock ?? 0);
  const unit = unitLabels[ingredient.unit] || ingredient.unit || "kg";
  const status = getStockStatus(stock, minStock);
  const isActive = ingredient.isActive !== false;

  const handleSaveName = async () => {
    const name = editedName.trim();
    if (!name) return;

    try {
      const updated = await updateName(ingredient._id, { name });
      setIngredients((items) => items.map((item) => item._id === updated._id ? updated : item));
      setEditedName(updated.name);
      setEditingName(false);
    } catch (error) {
      await Swal.fire({ icon: "error", title: "No se pudo actualizar", text: error.message });
    }
  };

  const handleSavePrice = async () => {
    const price = Number(editedPrice);
    if (!Number.isFinite(price) || price < 0) {
      await Swal.fire({ icon: "warning", title: "Precio inválido", text: "Ingresá un precio válido." });
      return;
    }

    try {
      const response = await updateUnitPrice(ingredient._id, { unitPrice: price });
      const updated = response.ingredient;
      setIngredients((items) => items.map((item) => item._id === updated._id ? updated : item));
      setEditedPrice(updated.unitPrice);
      setEditingPrice(false);
    } catch (error) {
      await Swal.fire({ icon: "error", title: "No se pudo actualizar", text: error.message });
    }
  };

  return (
    <tr className={`ingredients-table-row stock-${status.type} ${!isActive ? "ingredient-row-archived" : ""}`}>
      <td className="ingredient-name-cell" data-label="Ingrediente">
        <div className="ingredient-name-content">
          <div className="ingredient-name-main">
            {editingName ? (
              <IngredientNameEditor value={editedName} setValue={setEditedName} onSave={handleSaveName} />
            ) : (
              <button type="button" className="ingredient-inline-name" onClick={() => setEditingName(true)} title="Editar nombre">
                {ingredient.name}<span aria-hidden="true">✎</span>
              </button>
            )}
          </div>
          {!isActive && <span className="ingredient-archived-label">Archivado · no disponible para nuevas recetas</span>}
          <div className="ingredient-mobile-status">
            <span className={`ingredient-status-badge ${status.type}`}>{status.label}</span>
          </div>
          {(ingredient.defaultBrand || ingredient.defaultSupplier) && (
            <small className="ingredient-secondary-info">
              {[ingredient.defaultBrand, ingredient.defaultSupplier].filter(Boolean).join(" · ")}
            </small>
          )}
        </div>
      </td>

      <td data-label="Stock disponible">
        <div className="ingredient-stock-value">
          <strong>{stock.toLocaleString("es-AR")}</strong><span>{unit}</span>
          <span className={`ingredient-status-badge ${status.type}`}>{status.label}</span>
        </div>
      </td>
      <td data-label="Stock mínimo">
        <span className="ingredient-min-stock">{minStock.toLocaleString("es-AR")} {unit}</span>
      </td>
      <td data-label="Precio por unidad">
        {editingPrice ? (
          <IngredientPriceEditor value={editedPrice} setValue={setEditedPrice} onSave={handleSavePrice} />
        ) : (
          <button type="button" className="ingredient-inline-price" onClick={() => setEditingPrice(true)} title="Editar precio">
            <span>$ {formatPrice(ingredient.unitPrice)}</span><span aria-hidden="true">✎</span>
          </button>
        )}
      </td>
      <td className="ingredient-actions-cell" data-label="Acciones">
        <div className="ingredient-row-actions">
          <button type="button" className="ingredient-edit-button" onClick={() => onEdit(ingredient)}>Administrar</button>
        </div>
      </td>
    </tr>
  );
}
