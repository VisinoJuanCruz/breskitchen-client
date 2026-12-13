import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import * as ingredientApi from "../../api/ingredient.api.js";
import "./form-ingredientes.css";

function IngredientForm() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitHandler = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    const formData = new FormData(e.currentTarget);

    const newIngredient = {
      name: String(formData.get("name") || "").trim(),
      unit: formData.get("unit"),
      unitPrice: Number(formData.get("unitPrice")),
      stock: Number(formData.get("stock")),
      stockOperationId: globalThis.crypto?.randomUUID
        ? globalThis.crypto.randomUUID()
        : `ingredient-stock-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      minStock: Number(formData.get("minStock")),
      defaultBrand: String(formData.get("defaultBrand") || "").trim(),
      defaultSupplier: String(formData.get("defaultSupplier") || "").trim(),
      note: String(formData.get("note") || "").trim(),
    };

    if (
      !newIngredient.name ||
      !Number.isFinite(newIngredient.unitPrice) ||
      !Number.isFinite(newIngredient.stock) ||
      !Number.isFinite(newIngredient.minStock) ||
      newIngredient.unitPrice < 0 ||
      newIngredient.stock < 0 ||
      newIngredient.minStock < 0
    ) {
      await Swal.fire({
        title: "Revisá los datos",
        text: "El nombre es obligatorio y los valores numéricos no pueden ser negativos.",
        icon: "warning",
        confirmButtonColor: "#c90402",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await ingredientApi.create(newIngredient);

      await Swal.fire({
        title: "Ingrediente agregado",
        text: "El ingrediente se registró correctamente.",
        icon: "success",
        confirmButtonColor: "#c90402",
      });

      navigate("/stock");
    } catch (error) {
      console.error("Error al crear el ingrediente:", error);

      await Swal.fire({
        title: "No se pudo agregar",
        text: error.message || "Ocurrió un error al crear el ingrediente.",
        icon: "error",
        confirmButtonColor: "#c90402",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="ingredient-page">
      <section className="ingredient-create-card">
        <header className="ingredient-form-header">
          <div className="ingredient-form-logo">
            <img
              src="https://i.imgur.com/FS05DJJ.jpg"
              alt="Logo de Breskitchen"
            />
          </div>

          <span className="ingredient-form-eyebrow">Mi emprendimiento</span>
          <h1 className="ingredient-form-title">Agregar ingrediente</h1>
          <p>Registrá un ingrediente para llevar el control de tus costos y stock.</p>
        </header>

        <form className="ingredient-create-form" onSubmit={submitHandler}>
          <div className="ingredient-form-section">
            <h2>Información general</h2>

            <div className="ingredient-form-field">
              <label htmlFor="name">Nombre del ingrediente</label>
              <input
                type="text"
                id="name"
                name="name"
                placeholder="Ej. Harina 000"
                maxLength="100"
                required
              />
            </div>

            <div className="ingredient-form-field">
              <label htmlFor="unit">Unidad de medida</label>
              <select id="unit" name="unit" defaultValue="kg">
                <option value="kg">Kilogramo (kg)</option>
                <option value="g">Gramo (g)</option>
                <option value="l">Litro (l)</option>
                <option value="ml">Mililitro (ml)</option>
                <option value="unidad">Unidad</option>
              </select>
            </div>
          </div>

          <div className="ingredient-form-section">
            <h2>Costos y stock</h2>

            <div className="ingredient-form-grid">
              <div className="ingredient-form-field">
                <label htmlFor="unitPrice">Precio por unidad ($)</label>
                <input
                  type="number"
                  id="unitPrice"
                  name="unitPrice"
                  min="0"
                  step="0.01"
                  defaultValue="0"
                  required
                />
              </div>

              <div className="ingredient-form-field">
                <label htmlFor="stock">Stock inicial</label>
                <input
                  type="number"
                  id="stock"
                  name="stock"
                  min="0"
                  step="0.01"
                  defaultValue="0"
                />
              </div>

              <div className="ingredient-form-field">
                <label htmlFor="minStock">Stock mínimo</label>
                <input
                  type="number"
                  id="minStock"
                  name="minStock"
                  min="0"
                  step="0.01"
                  defaultValue="0"
                />
              </div>
            </div>

            <p className="ingredient-form-hint">
              El stock mínimo sirve como referencia para detectar cuándo necesitás reponer este ingrediente.
            </p>
          </div>

          <div className="ingredient-form-section">
            <h2>Información del proveedor</h2>

            <div className="ingredient-form-grid">
              <div className="ingredient-form-field">
                <label htmlFor="defaultBrand">Marca habitual</label>
                <input
                  type="text"
                  id="defaultBrand"
                  name="defaultBrand"
                  placeholder="Ej. Favorita"
                  maxLength="100"
                />
              </div>

              <div className="ingredient-form-field">
                <label htmlFor="defaultSupplier">Proveedor habitual</label>
                <input
                  type="text"
                  id="defaultSupplier"
                  name="defaultSupplier"
                  placeholder="Nombre del proveedor"
                  maxLength="150"
                />
              </div>
            </div>

            <div className="ingredient-form-field">
              <label htmlFor="note">Observaciones</label>
              <textarea
                id="note"
                name="note"
                rows="3"
                placeholder="Información adicional sobre este ingrediente..."
                maxLength="500"
              />
            </div>
          </div>

          <div className="ingredient-form-actions">
            <button
              className="ingredient-submit-button"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Guardando..." : "Agregar ingrediente"}
            </button>

            <button
              className="ingredient-cancel-button"
              type="button"
              onClick={() => navigate("/stock")}
              disabled={isSubmitting}
            >
              Cancelar
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

export default IngredientForm;
