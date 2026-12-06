import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  update,
  archive,
  restore,
  remove,
  getPriceHistory,
} from "../../api/ingredient.api";
import "./edit-ingredient-modal.css";

const formatDate = (value) =>
  new Date(value).toLocaleString("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  });

const formatPrice = (value) =>
  Number(value ?? 0).toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function EditIngredientModal({ ingredient, onClose, setIngredients }) {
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
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isActive = ingredient.isActive !== false;

  useEffect(() => {
    let isMounted = true;
    setHistoryLoading(true);

    getPriceHistory(ingredient._id)
      .then((data) => {
        if (isMounted) setHistory(data);
      })
      .catch((error) => {
        console.error("Error al cargar historial:", error);
        if (isMounted) setHistory([]);
      })
      .finally(() => {
        if (isMounted) setHistoryLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [ingredient._id]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (isSaving || isArchiving || isDeleting) return;

    const data = {
      ...form,
      name: form.name.trim(),
      stock: Number(form.stock),
      minStock: Number(form.minStock),
      unitPrice: Number(form.unitPrice),
      defaultBrand: form.defaultBrand.trim(),
      defaultSupplier: form.defaultSupplier.trim(),
      note: form.note.trim(),
    };

    if (
      !data.name ||
      !Number.isFinite(data.stock) || data.stock < 0 ||
      !Number.isFinite(data.minStock) || data.minStock < 0 ||
      !Number.isFinite(data.unitPrice) || data.unitPrice < 0
    ) {
      await Swal.fire({
        icon: "warning",
        title: "Revisá los datos",
        text: "El nombre es obligatorio y los valores numéricos no pueden ser negativos.",
        confirmButtonColor: "#c90402",
      });
      return;
    }

    setIsSaving(true);
    try {
      const saved = await update(ingredient._id, data);
      setIngredients((items) =>
        items.map((item) => String(item._id) === String(ingredient._id) ? saved : item)
      );
      onClose();
      Swal.fire({ icon: "success", title: "Ingrediente actualizado", timer: 1500, showConfirmButton: false });
    } catch (error) {
      await Swal.fire({ icon: "error", title: "No se pudo actualizar", text: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleArchiveToggle = async () => {
    const action = isActive ? archive : restore;
    const confirmation = await Swal.fire({
      icon: "question",
      title: isActive ? "¿Archivar ingrediente?" : "¿Reactivar ingrediente?",
      text: isActive
        ? "Dejará de aparecer al crear nuevas recetas. Las recetas existentes conservarán este ingrediente."
        : "Volverá a estar disponible para nuevas recetas.",
      showCancelButton: true,
      confirmButtonText: isActive ? "Archivar" : "Reactivar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#c90402",
    });
    if (!confirmation.isConfirmed) return;

    setIsArchiving(true);
    try {
      const response = await action(ingredient._id);
      const updated = response.ingredient;
      setIngredients((items) => items.map((item) => String(item._id) === String(ingredient._id) ? updated : item));
      onClose();
    } catch (error) {
      await Swal.fire({ icon: "error", title: "No se pudo cambiar el estado", text: error.message });
    } finally {
      setIsArchiving(false);
    }
  };

  const handleDelete = async () => {
    const confirmation = await Swal.fire({
      icon: "warning",
      title: "¿Eliminar definitivamente?",
      text: "Solo se podrá eliminar si ninguna receta utiliza este ingrediente. Si está en uso, deberás archivarlo.",
      showCancelButton: true,
      confirmButtonText: "Eliminar definitivamente",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#a32620",
    });
    if (!confirmation.isConfirmed) return;

    setIsDeleting(true);
    try {
      await remove(ingredient._id);
      setIngredients((items) => items.filter((item) => String(item._id) !== String(ingredient._id)));
      onClose();
      Swal.fire({ icon: "success", title: "Ingrediente eliminado", timer: 1500, showConfirmButton: false });
    } catch (error) {
      const recipes = error.details?.recipes ?? [];
      const recipeList = recipes.length
        ? ` Recetas asociadas: ${recipes.map((recipe) => recipe.name).join(", ")}.`
        : "";
      await Swal.fire({
        icon: "error",
        title: "No se puede eliminar",
        text: `${error.message}${recipeList}`,
        confirmButtonColor: "#c90402",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const busy = isSaving || isArchiving || isDeleting;

  return (
    <div className="ingredient-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onClose();
    }}>
      <section className="ingredient-modal" role="dialog" aria-modal="true" aria-labelledby="ingredient-modal-title">
        <header className="ingredient-modal-header">
          <div>
            <span className="ingredient-modal-eyebrow">Mi emprendimiento</span>
            <h2 id="ingredient-modal-title">Administrar ingrediente</h2>
            <p>Actualizá sus datos, revisá la evolución del precio o archivalo.</p>
          </div>
          <button type="button" className="ingredient-modal-close" onClick={onClose} disabled={busy} aria-label="Cerrar">×</button>
        </header>

        <form className="ingredient-modal-form" onSubmit={handleSave}>
          <div className="ingredient-form-section">
            <h3>Información general</h3>
            <div className="ingredient-form-grid">
              <div className="form-group">
                <label htmlFor="edit-ingredient-name">Nombre</label>
                <input id="edit-ingredient-name" name="name" value={form.name} onChange={handleChange} maxLength="100" required />
              </div>
              <div className="form-group">
                <label htmlFor="edit-ingredient-unit">Unidad</label>
                <select id="edit-ingredient-unit" name="unit" value={form.unit} onChange={handleChange}>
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
                <input id="edit-ingredient-price" type="number" name="unitPrice" min="0" step="0.01" value={form.unitPrice} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="edit-ingredient-stock">Stock actual</label>
                <input id="edit-ingredient-stock" type="number" name="stock" min="0" step="0.01" value={form.stock} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label htmlFor="edit-ingredient-min-stock">Stock mínimo</label>
                <input id="edit-ingredient-min-stock" type="number" name="minStock" min="0" step="0.01" value={form.minStock} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="ingredient-form-section">
            <h3>Proveedor y observaciones</h3>
            <div className="ingredient-form-grid">
              <div className="form-group">
                <label htmlFor="edit-ingredient-brand">Marca habitual</label>
                <input id="edit-ingredient-brand" name="defaultBrand" value={form.defaultBrand} onChange={handleChange} maxLength="100" />
              </div>
              <div className="form-group">
                <label htmlFor="edit-ingredient-supplier">Proveedor habitual</label>
                <input id="edit-ingredient-supplier" name="defaultSupplier" value={form.defaultSupplier} onChange={handleChange} maxLength="150" />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="edit-ingredient-note">Observaciones</label>
              <textarea id="edit-ingredient-note" name="note" rows="3" value={form.note} onChange={handleChange} maxLength="500" />
            </div>
          </div>

          <div className="ingredient-form-section ingredient-price-history-section">
            <h3>Historial de precios</h3>
            {historyLoading ? (
              <p className="ingredient-history-empty">Cargando historial...</p>
            ) : history.length === 0 ? (
              <p className="ingredient-history-empty">Todavía no hay cambios de precio registrados.</p>
            ) : (
              <div className="ingredient-history-list">
                {history.map((entry) => (
                  <article className="ingredient-history-item" key={entry._id}>
                    <div className="ingredient-history-prices">
                      <span>$ {formatPrice(entry.previousPrice)}</span>
                      <span aria-hidden="true">→</span>
                      <strong>$ {formatPrice(entry.newPrice)}</strong>
                    </div>
                    <time dateTime={entry.createdAt}>{formatDate(entry.createdAt)}</time>
                    {(entry.brand || entry.supplier || entry.note) && (
                      <small>{[entry.brand, entry.supplier, entry.note].filter(Boolean).join(" · ")}</small>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>

          <footer className="ingredient-modal-actions ingredient-modal-actions-expanded">
            <div className="ingredient-modal-secondary-actions">
              <button type="button" className="ingredient-modal-delete" onClick={handleDelete} disabled={busy}>Eliminar definitivamente</button>
              <button type="button" className="ingredient-modal-archive" onClick={handleArchiveToggle} disabled={busy}>
                {isArchiving ? "Procesando..." : isActive ? "Archivar ingrediente" : "Reactivar ingrediente"}
              </button>
            </div>
            <div className="ingredient-modal-main-actions">
              <button type="button" className="ingredient-modal-cancel" onClick={onClose} disabled={busy}>Cancelar</button>
              <button type="submit" className="ingredient-modal-save" disabled={busy}>{isSaving ? "Guardando..." : "Guardar cambios"}</button>
            </div>
          </footer>
        </form>
      </section>
    </div>
  );
}
