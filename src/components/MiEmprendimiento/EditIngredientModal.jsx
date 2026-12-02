
import { useState } from "react";
import Swal from "sweetalert2";
import { update, remove } from "../../api/ingredient.api";
import "./edit-ingredient-modal.css";

export default function EditIngredientModal({
  ingredient,
  onClose,
  setIngredients,
}) {
  const [form, setForm] = useState({
    name: ingredient.name ?? "",
    unit: ingredient.unit ?? "kg",
    stock: ingredient.stock ?? 0,
    minStock: ingredient.minStock ?? 0,
    unitPrice: ingredient.unitPrice ?? 0,
    defaultBrand: ingredient.defaultBrand ?? "",
    defaultSupplier: ingredient.defaultSupplier ?? "",
    note: ingredient.note ?? "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
  e.preventDefault();

  if (isSaving || isDeleting) return;

  const updatedData = {
    ...form,
    name: form.name.trim(),
    unitPrice: Number(form.unitPrice),
    stock: Number(form.stock),
    minStock: Number(form.minStock),
    defaultBrand: form.defaultBrand.trim(),
    defaultSupplier: form.defaultSupplier.trim(),
    note: form.note.trim(),
  };

  if (
    !updatedData.name ||
    !Number.isFinite(updatedData.unitPrice) ||
    !Number.isFinite(updatedData.stock) ||
    !Number.isFinite(updatedData.minStock) ||
    updatedData.unitPrice < 0 ||
    updatedData.stock < 0 ||
    updatedData.minStock < 0
  ) {
    await Swal.fire({
      title: "Revisá los datos",
      text: "El nombre es obligatorio y los valores numéricos no pueden ser negativos.",
      icon: "warning",
      confirmButtonColor: "#c90402",
    });
    return;
  }

  setIsSaving(true);

  try {
    const response = await update(ingredient._id, updatedData);

    // Compatibilidad con respuestas directas o respuestas Axios.
    const savedIngredient = response?.data ?? response;

    const ingredientToUpdate = {
      ...ingredient,
      ...updatedData,
      ...(savedIngredient && typeof savedIngredient === "object"
        ? savedIngredient
        : {}),
    };

    setIngredients((previous) =>
      previous.map((item) =>
        String(item._id) === String(ingredient._id)
          ? ingredientToUpdate
          : item
      )
    );

    // Cerramos el modal inmediatamente después de guardar.
    onClose();

    // La notificación ya no bloquea el cierre del modal.
    Swal.fire({
      icon: "success",
      title: "Ingrediente actualizado",
      timer: 1800,
      showConfirmButton: false,
    });

  } catch (error) {
    console.error("Error al actualizar el ingrediente:", error);

    Swal.fire({
      icon: "error",
      title: "No se pudo actualizar",
      text: error.message || "Ocurrió un error al guardar los cambios.",
      confirmButtonColor: "#c90402",
    });
  } finally {
    setIsSaving(false);
  }
};

  const handleDelete = async () => {
    if (isSaving || isDeleting) return;

    const result = await Swal.fire({
      title: "¿Eliminar ingrediente?",
      text: `Vas a eliminar "${ingredient.name}". Esta acción no se puede deshacer.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#c90402",
      cancelButtonColor: "#74665e",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    setIsDeleting(true);

    try {
      await remove(ingredient._id);

      setIngredients((previous) =>
        previous.filter(
          (item) => String(item._id) !== String(ingredient._id)
        )
      );

      await Swal.fire({
        icon: "success",
        title: "Ingrediente eliminado",
        confirmButtonColor: "#c90402",
      });

      onClose();
    } catch (error) {
      console.error("Error al eliminar el ingrediente:", error);

      await Swal.fire({
        icon: "error",
        title: "No se pudo eliminar",
        text: error.message || "Ocurrió un error al eliminar el ingrediente.",
        confirmButtonColor: "#c90402",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="ingredient-modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isSaving && !isDeleting) {
          onClose();
        }
      }}
    >
      <section
        className="ingredient-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ingredient-modal-title"
      >
        <header className="ingredient-modal-header">
          <div>
            <span className="ingredient-modal-eyebrow">Mi emprendimiento</span>
            <h2 id="ingredient-modal-title">Editar ingrediente</h2>
            <p>Actualizá la información y el stock del ingrediente.</p>
          </div>

          <button
            type="button"
            className="ingredient-modal-close"
            onClick={onClose}
            disabled={isSaving || isDeleting}
            aria-label="Cerrar"
          >
            ×
          </button>
        </header>

        <form className="ingredient-modal-form" onSubmit={handleSave}>
          <div className="ingredient-form-section">
            <h3>Información general</h3>

            <div className="ingredient-form-grid">
              <div className="form-group">
                <label htmlFor="edit-ingredient-name">Nombre</label>
                <input
                  id="edit-ingredient-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  maxLength="100"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-ingredient-unit">Unidad</label>
                <select
                  id="edit-ingredient-unit"
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                >
                  <option value="kg">Kilogramo (kg)</option>
                  <option value="g">Gramo (g)</option>
                  <option value="l">Litro (l)</option>
                  <option value="ml">Mililitro (ml)</option>
                  <option value="unidad">Unidad</option>
                </select>
              </div>
            </div>
          </div>

          <div className="ingredient-form-section">
            <h3>Costos y stock</h3>

            <div className="ingredient-form-grid">
              <div className="form-group">
                <label htmlFor="edit-ingredient-price">Precio por unidad ($)</label>
                <input
                  id="edit-ingredient-price"
                  type="number"
                  name="unitPrice"
                  min="0"
                  step="0.01"
                  value={form.unitPrice}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-ingredient-stock">Stock actual</label>
                <input
                  id="edit-ingredient-stock"
                  type="number"
                  name="stock"
                  min="0"
                  step="0.01"
                  value={form.stock}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-ingredient-min-stock">Stock mínimo</label>
                <input
                  id="edit-ingredient-min-stock"
                  type="number"
                  name="minStock"
                  min="0"
                  step="0.01"
                  value={form.minStock}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="ingredient-form-section">
            <h3>Proveedor y observaciones</h3>

            <div className="ingredient-form-grid">
              <div className="form-group">
                <label htmlFor="edit-ingredient-brand">Marca habitual</label>
                <input
                  id="edit-ingredient-brand"
                  name="defaultBrand"
                  value={form.defaultBrand}
                  onChange={handleChange}
                  maxLength="100"
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-ingredient-supplier">Proveedor habitual</label>
                <input
                  id="edit-ingredient-supplier"
                  name="defaultSupplier"
                  value={form.defaultSupplier}
                  onChange={handleChange}
                  maxLength="150"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="edit-ingredient-note">Observaciones</label>
              <textarea
                id="edit-ingredient-note"
                name="note"
                rows="3"
                value={form.note}
                onChange={handleChange}
                maxLength="500"
              />
            </div>
          </div>

          <footer className="ingredient-modal-actions">
            <button
              type="button"
              className="ingredient-modal-delete"
              onClick={handleDelete}
              disabled={isSaving || isDeleting}
            >
              {isDeleting ? "Eliminando..." : "Eliminar"}
            </button>

            <div className="ingredient-modal-main-actions">
              <button
                type="button"
                className="ingredient-modal-cancel"
                onClick={onClose}
                disabled={isSaving || isDeleting}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="ingredient-modal-save"
                disabled={isSaving || isDeleting}
              >
                {isSaving ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </footer>
        </form>
      </section>
    </div>
  );
}
