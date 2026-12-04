
import { useMemo, useState } from "react";
import IngredientRow from "./IngredientRow";

export default function IngredientTable({
  ingredients,
  setIngredients,
  onEdit,
}) {
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("all");

  const filteredIngredients = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return ingredients.filter((ingredient) => {
      const matchesSearch =
        !normalizedSearch ||
        [
          ingredient.name,
          ingredient.defaultBrand,
          ingredient.defaultSupplier,
        ]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(normalizedSearch));

      const stock = Number(ingredient.stock ?? 0);
      const minStock = Number(ingredient.minStock ?? 0);

      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "low" && stock > 0 && minStock > 0 && stock <= minStock) ||
        (stockFilter === "empty" && stock <= 0) ||
        (stockFilter === "ok" && stock > 0 && (minStock <= 0 || stock > minStock));

      return matchesSearch && matchesStock;
    });
  }, [ingredients, search, stockFilter]);

  const lowStockCount = ingredients.filter((ingredient) => {
    const stock = Number(ingredient.stock ?? 0);
    const minStock = Number(ingredient.minStock ?? 0);
    return stock > 0 && minStock > 0 && stock <= minStock;
  }).length;

  const emptyStockCount = ingredients.filter(
    (ingredient) => Number(ingredient.stock ?? 0) <= 0
  ).length;

  return (
    <section className="ingredients-table-section">
      <div className="ingredients-toolbar">
        <div className="ingredients-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Buscar ingrediente, marca o proveedor..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Buscar ingredientes"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Limpiar búsqueda"
            >
              ×
            </button>
          )}
        </div>

        <label className="ingredients-filter">
          <span>Estado del stock</span>
          <select
            value={stockFilter}
            onChange={(event) => setStockFilter(event.target.value)}
          >
            <option value="all">Todos ({ingredients.length})</option>
            <option value="ok">Stock disponible</option>
            <option value="low">Stock bajo ({lowStockCount})</option>
            <option value="empty">Agotados ({emptyStockCount})</option>
          </select>
        </label>
      </div>

      <div className="ingredients-results-info">
        <span>
          {filteredIngredients.length} de {ingredients.length} ingredientes
        </span>
        {(lowStockCount > 0 || emptyStockCount > 0) && (
          <span className="ingredients-alert-summary">
            {lowStockCount + emptyStockCount} requieren atención
          </span>
        )}
      </div>

      {filteredIngredients.length > 0 ? (
        <div className="ingredients-table-wrapper">
          <table className="ingredients-list-table">
            <thead>
              <tr>
                <th>Ingrediente</th>
                <th>Stock disponible</th>
                <th>Stock mínimo</th>
                <th>Precio por unidad</th>
                <th className="ingredients-actions-heading">Acciones</th>
              </tr>
            </thead>

            <tbody>
              {filteredIngredients.map((ingredient) => (
                <IngredientRow
                  key={ingredient._id}
                  ingredient={ingredient}
                  setIngredients={setIngredients}
                  onEdit={onEdit}
                />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="ingredients-empty-state">
          <span aria-hidden="true">⌕</span>
          <h3>
            {ingredients.length === 0
              ? "Todavía no tenés ingredientes"
              : "No encontramos resultados"}
          </h3>
          <p>
            {ingredients.length === 0
              ? "Cuando agregues ingredientes, aparecerán en esta sección."
              : "Probá con otro nombre o cambiá los filtros."}
          </p>
          {(search || stockFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStockFilter("all");
              }}
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}
    </section>
  );
}
