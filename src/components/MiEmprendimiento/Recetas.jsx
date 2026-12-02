import { useEffect, useMemo, useState } from "react";
import * as recipeApi from "../../api/recipe.api";
import { Link } from "react-router-dom";

import "./recetas.css";

const UNIT_LABELS = {
  kg: "kg",
  g: "gr",
  l: "l",
  ml: "ml",
  unidad: "u",
  porcion: "porción",
  porción: "porción",
  docena: "docena",
};

const formatCurrency = (value) =>
  `$ ${Math.round(Number(value) || 0).toLocaleString("es-AR")}`;

const formatQuantity = (value) => {
  if (value === null || value === undefined || value === "") return "—";

  const number = Number(value);

  return Number.isFinite(number)
    ? number.toLocaleString("es-AR", { maximumFractionDigits: 3 })
    : value;
};

const getUnitLabel = (unit) => UNIT_LABELS[unit] || unit || "";

const normalizeText = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

const groupIngredientsByStage = (ingredients = []) =>
  ingredients.reduce((groups, item) => {
    const stage = item.stage || "General";

    if (!groups[stage]) {
      groups[stage] = [];
    }

    groups[stage].push(item);
    return groups;
  }, {});

const calculateIngredientCost = (item) =>
  typeof item.cost === "number" ? item.cost : 0;

export default function Recetas() {
  const [cakes, setCakes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadRecipes = async () => {
      setIsLoading(true);
      setError("");

      try {
        const recipes = await recipeApi.getAll();

        if (isMounted) {
          setCakes(Array.isArray(recipes) ? recipes : []);
        }
      } catch (err) {
        console.error("Error al obtener las recetas:", err);

        if (isMounted) {
          setError(
            "No se pudieron cargar las recetas. Revisá tu conexión e intentá nuevamente.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadRecipes();

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const filteredCakes = useMemo(() => {
    const search = normalizeText(searchTerm);

    if (!search) return cakes;

    return cakes.filter((cake) => {
      const ingredientNames = (cake.ingredients || [])
        .map((item) => item.ingredient?.name || "")
        .join(" ");

      const searchableContent = [
        cake.name,
        cake.description,
        cake.category,
        ingredientNames,
      ].join(" ");

      return normalizeText(searchableContent).includes(search);
    });
  }, [cakes, searchTerm]);

  const getRecipeCost = (cake) => {
    if (typeof cake.totalCost === "number") {
      return cake.totalCost;
    }

    return (cake.ingredients || []).reduce(
      (total, item) => total + calculateIngredientCost(item),
      0,
    );
  };

  const getRecipeYield = (cake) => {
    if (!cake.yieldQuantity) return null;

    const unit = getUnitLabel(cake.yieldUnit);
    const name = cake.yieldName ? ` ${cake.yieldName}` : "";

    return `${formatQuantity(cake.yieldQuantity)} ${unit}${name}`.trim();
  };

  return (
    <main className="recipes-page">
      <header className="recipes-header">
        <div>
          <span className="recipes-eyebrow">MI EMPRENDIMIENTO</span>
          <h1>Mis recetas</h1>
          <p>
            Consultá tus preparaciones, ingredientes y costos de producción.
          </p>
        </div>

        <div className="recipes-counter">
          <span className="recipes-counter-number">{cakes.length}</span>
          <span className="recipes-counter-label">
            {cakes.length === 1 ? "receta registrada" : "recetas registradas"}
          </span>
        </div>
      </header>

      <section className="recipes-toolbar">
        <div className="recipes-search">
          <span className="recipes-search-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.5 4.5" />
            </svg>
          </span>

          <input
            type="search"
            placeholder="Buscar por receta, categoría o ingrediente..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            aria-label="Buscar recetas"
          />

          {searchTerm && (
            <button
              type="button"
              className="recipes-clear-search"
              onClick={() => setSearchTerm("")}
              aria-label="Limpiar búsqueda"
            >
              ×
            </button>
          )}
        </div>

        <span className="recipes-results-count">
          {filteredCakes.length}{" "}
          {filteredCakes.length === 1 ? "resultado" : "resultados"}
        </span>
      </section>

      {isLoading ? (
        <div className="recipes-state">
          <span className="recipes-spinner" />
          <p>Cargando tus recetas...</p>
        </div>
      ) : error ? (
        <div className="recipes-state recipes-state-error">
          <h2>No se pudieron cargar las recetas</h2>
          <p>{error}</p>
          <button
            type="button"
            className="recipes-primary-button"
            onClick={() => setReloadKey((previous) => previous + 1)}
          >
            Reintentar
          </button>
        </div>
      ) : cakes.length === 0 ? (
        <div className="recipes-state">
          <h2>Todavía no tenés recetas</h2>
          <p>Cuando crees una receta, aparecerá en esta sección.</p>
        </div>
      ) : filteredCakes.length === 0 ? (
        <div className="recipes-state">
          <h2>No encontramos recetas</h2>
          <p>Probá con otro nombre, categoría o ingrediente.</p>
          <button
            type="button"
            className="recipes-secondary-button"
            onClick={() => setSearchTerm("")}
          >
            Limpiar búsqueda
          </button>
        </div>
      ) : (
        <section className="recipes-grid" aria-label="Listado de recetas">
          {filteredCakes.map((cake, index) => {
            const ingredients = Array.isArray(cake.ingredients)
              ? cake.ingredients
              : [];

            const groupedIngredients = groupIngredientsByStage(ingredients);
            const totalCost = getRecipeCost(cake);
            const recipeYield = getRecipeYield(cake);
            const recipeId = cake._id;

            return (
              <article
                className="recipe-card"
                key={recipeId || cake.name || index}
              >
                <div className="recipe-card-content">
                  <div className="recipe-card-heading">
                    <h2>{cake.name || "Receta sin nombre"}</h2>
                  </div>

                  <div className="recipe-card-image">
                    {cake.image ? (
                      <img
                        src={cake.image}
                        alt={cake.name || "Imagen de receta"}
                        loading="lazy"
                      />
                    ) : (
                      <div className="recipe-image-placeholder">
                        <span>Sin imagen</span>
                      </div>
                    )}

                    
                  </div>

                  {cake.description && (
                    <p className="recipe-description">{cake.description}</p>
                  )}

                  {recipeYield && (
                    <div className="recipe-yield">
                      <span>Rendimiento</span>
                      <strong>{recipeYield}</strong>
                    </div>
                  )}

                  <div className="recipe-section">
                    <div className="recipe-section-heading">
                      <h3>Ingredientes</h3>
                      <span>{ingredients.length}</span>
                    </div>

                    {ingredients.length > 0 ? (
                      <div className="recipe-stages">
                        {Object.entries(groupedIngredients).map(
                          ([stage, items]) => (
                            <div className="recipe-stage" key={stage}>
                              <h4>{stage}</h4>

                              <ul className="recipe-ingredient-list">
                                {items.map((item, itemIndex) => {
                                  const ingredientName =
                                    item.ingredient?.name ||
                                    "Ingrediente no disponible";

                                  const unit = getUnitLabel(
                                    item.quantityUnit || item.ingredient?.unit,
                                  );

                                  return (
                                    <li
                                      key={
                                        item._id ||
                                        `${ingredientName}-${itemIndex}`
                                      }
                                    >
                                      <span className="recipe-ingredient-name">
                                        {ingredientName}
                                      </span>
                                      <strong>
                                        {formatQuantity(item.quantity)} {unit}
                                      </strong>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          ),
                        )}
                      </div>
                    ) : (
                      <p className="recipe-muted">
                        Sin ingredientes registrados.
                      </p>
                    )}
                  </div>

                  <div className="recipe-section recipe-cost-section">
                    <h3>Costos por ingrediente</h3>

                    {ingredients.length > 0 ? (
                      <ul className="recipe-cost-list">
                        {ingredients.map((item, itemIndex) => (
                          <li
                            key={
                              item._id ||
                              `${item.ingredient?.name || "ingrediente"}-${itemIndex}`
                            }
                          >
                            <span>
                              {item.ingredient?.name ||
                                "Ingrediente no disponible"}
                            </span>
                            <strong>
                              {formatCurrency(calculateIngredientCost(item))}
                            </strong>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="recipe-muted">
                        No hay costos para mostrar.
                      </p>
                    )}
                  </div>

                  <div className="recipe-total-cost">
                    <span>Costo total de la receta</span>
                    <strong>{formatCurrency(totalCost)}</strong>
                  </div>

                  {recipeId && (
                    <Link
                      to={`/editar-receta/${recipeId}`}
                      className="recipe-edit-button"
                    >
                      Editar receta
                      <span aria-hidden="true">✏</span>
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
