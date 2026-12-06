
import React, { useEffect, useMemo, useState } from "react";
import "./listaDePrecios.css";
import { API_URL } from "../../api/config.js";
import { Link } from "react-router-dom";
import * as recipeApi from "../../api/recipe.api";

const calculateIngredientCost = (cake) => {
  if (cake?.costCalculationValid === false) return null;

  const totalCost = Number(cake?.totalCost);

  if (!Number.isFinite(totalCost) || totalCost < 0) {
    return null;
  }

  return totalCost;
};

const calculateProfitDifference = (cake) => {
  const cost = calculateIngredientCost(cake);
  const price = Number(cake?.price);

  if (cost === null || !Number.isFinite(price)) return null;

  return price - cost;
};

// Recargo sobre costo (markup).
const calculateMarkupPercentage = (cake) => {
  const cost = calculateIngredientCost(cake);
  const profit = calculateProfitDifference(cake);

  if (cost === null || cost <= 0 || profit === null) {
    return null;
  }

  return (profit / cost) * 100;
};

// Margen sobre precio de venta.
const calculateProfitMargin = (cake) => {
  const price = Number(cake?.price);
  const profit = calculateProfitDifference(cake);

  if (!Number.isFinite(price) || price <= 0 || profit === null) {
    return null;
  }

  return (profit / price) * 100;
};

const getProfitabilityClass = (margin) => {
  if (margin === null || !Number.isFinite(margin)) {
    return "is-unavailable";
  }

  if (margin >= 40) return "is-profitable";
  if (margin >= 20) return "is-warning";

  return "is-critical";
};

const formatMoney = (value) => {
  if (value === null || !Number.isFinite(value)) return "—";

  return `$${value.toFixed(2)}`;
};

const formatPercentage = (value) => {
  if (value === null || !Number.isFinite(value)) return "—";

  return `${value.toFixed(2)}%`;
};

export default function ListaDePrecios({
  isLoggedIn,
  cakes = [],
  cakesLoading = false,
  onCakeUpdated,
}) {
  const [editingPrice, setEditingPrice] = useState(null);
  const [editedPrice, setEditedPrice] = useState("");
  const [savingPrice, setSavingPrice] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [adminCakes, setAdminCakes] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");

  useEffect(() => {
    if (!isLoggedIn) {
      setAdminCakes([]);
      setAdminError("");
      return undefined;
    }

    let isMounted = true;

    const loadAdminCakes = async () => {
      setAdminLoading(true);
      setAdminError("");

      try {
        const result = await recipeApi.getAll();
        if (isMounted) {
          setAdminCakes(Array.isArray(result) ? result : []);
        }
      } catch (error) {
        console.error("Error al cargar la lista administrativa:", error);
        if (isMounted) {
          setAdminError("No se pudieron cargar los costos. Volvé a iniciar sesión e intentá nuevamente.");
        }
      } finally {
        if (isMounted) setAdminLoading(false);
      }
    };

    loadAdminCakes();

    return () => {
      isMounted = false;
    };
  }, [isLoggedIn]);

  const displayedCakes = isLoggedIn ? adminCakes : cakes;

  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });

  const handleSort = (key) => {
    setSortConfig((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc"
          ? "desc"
          : "asc",
    }));
  };

  const getSortValue = (cake, key) => {
    switch (key) {
      case "name":
        return cake.name || "";

      case "price":
        return Number(cake.price) || 0;

      case "cost":
        return calculateIngredientCost(cake);

      case "profit":
        return calculateProfitDifference(cake);

      case "markup":
        return calculateMarkupPercentage(cake);

      case "margin":
        return calculateProfitMargin(cake);

      default:
        return "";
    }
  };

  const sortedCakes = useMemo(() => {
    const result = [...displayedCakes];

    if (!sortConfig.key) return result;

    result.sort((a, b) => {
      const valueA = getSortValue(a, sortConfig.key);
      const valueB = getSortValue(b, sortConfig.key);

      // Los valores no calculables siempre quedan al final.
      if (valueA === null || valueB === null) {
        if (valueA === null && valueB === null) return 0;
        return valueA === null ? 1 : -1;
      }

      let comparison;

      if (typeof valueA === "string") {
        comparison = valueA.localeCompare(valueB, "es", {
          sensitivity: "base",
        });
      } else {
        comparison = valueA - valueB;
      }

      return sortConfig.direction === "asc"
        ? comparison
        : -comparison;
    });

    return result;
  }, [displayedCakes, sortConfig]);

  const filteredCakes = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return sortedCakes.filter((cake) =>
      (cake.name || "").toLowerCase().includes(normalizedSearch)
    );
  }, [sortedCakes, searchTerm]);

  const sortIndicator = (key) => {
    if (sortConfig.key !== key) return "↕";

    return sortConfig.direction === "asc" ? "↑" : "↓";
  };

  const handleEditPrice = (cake) => {
    setEditingPrice(cake._id);
    setEditedPrice(String(cake.price ?? ""));
  };

  const handleCancelEdit = () => {
    setEditingPrice(null);
    setEditedPrice("");
  };

  const handleSavePrice = async (cake) => {
    const newPrice = Number(editedPrice);

    if (
      editedPrice.trim() === "" ||
      !Number.isFinite(newPrice) ||
      newPrice < 0
    ) {
      alert("Ingresá un precio válido mayor o igual a cero.");
      return;
    }

    try {
      setSavingPrice(true);

      const response = await fetch(
        `${API_URL}/api/cakes/updatePrice/${cake._id}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ price: newPrice }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `No se pudo actualizar el precio. Código: ${response.status}`
        );
      }

      const updatedCake = await response.json();

      const cakeToUpdate =
        updatedCake && updatedCake._id
          ? updatedCake
          : { ...cake, price: newPrice };

      setAdminCakes((previousCakes) =>
        previousCakes.map((item) =>
          String(item._id) === String(cake._id)
            ? { ...item, ...cakeToUpdate, totalCost: item.totalCost, costCalculationValid: item.costCalculationValid }
            : item,
        ),
      );
      onCakeUpdated?.(cakeToUpdate);

      setEditingPrice(null);
      setEditedPrice("");
    } catch (error) {
      console.error("Error al actualizar el precio:", error);
      alert("No se pudo actualizar el precio. Intentá nuevamente.");
    } finally {
      setSavingPrice(false);
    }
  };

  const renderSortButton = (label, key) => (
    <button
      type="button"
      className="price-sort-button"
      onClick={() => handleSort(key)}
      aria-label={`Ordenar por ${label}`}
    >
      {label}
      <span className="price-sort-indicator">
        {sortIndicator(key)}
      </span>
    </button>
  );

  if (isLoggedIn ? adminLoading : cakesLoading) {
    return (
      <main className="price-list-container">
        <header className="price-list-header">
          <span className="price-list-eyebrow">Breskitchen</span>
          <h1 className="price-list-title">Lista de precios</h1>
        </header>

        <p className="price-list-status">Cargando productos...</p>
      </main>
    );
  }

  return (
    <main className="price-list-container">
      <header className="price-list-header">
        <span className="price-list-eyebrow">
          {isLoggedIn ? "Panel del emprendimiento" : "Nuestros productos"}
        </span>

        <h1 className="price-list-title">Lista de precios</h1>

        <p className="price-list-description">
          {isLoggedIn
            ? "Consultá precios, costos y rentabilidad de tus preparaciones."
            : "Consultá nuestros productos y encontrá tu próximo favorito."}
        </p>
      </header>

      <div className="price-list-search">
        <span className="price-list-search-icon" aria-hidden="true">
          ⌕
        </span>

        <input
          type="search"
          placeholder="Buscar un producto..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          aria-label="Buscar productos por nombre"
        />

        {searchTerm && (
          <button
            type="button"
            className="price-list-search-clear"
            onClick={() => setSearchTerm("")}
            aria-label="Limpiar búsqueda"
          >
            ×
          </button>
        )}
      </div>

      {isLoggedIn && (
        <>
          <div className="price-list-admin-note">
            <span aria-hidden="true">ℹ</span>
            Seleccioná un precio para modificarlo. Usá el lápiz para editar
            la receta.
          </div>

          <div className="price-list-profitability-legend">
            <span className="legend-title">Margen sobre venta:</span>

            <span className="legend-item">
              <span className="legend-dot is-profitable-dot" />
              Saludable: 40% o más
            </span>

            <span className="legend-item">
              <span className="legend-dot is-warning-dot" />
              Bajo: 20% a 39,99%
            </span>

            <span className="legend-item">
              <span className="legend-dot is-critical-dot" />
              Crítico: menos de 20%
            </span>
          </div>
        </>
      )}

      {adminError && isLoggedIn && (
        <p className="price-list-status" role="alert">{adminError}</p>
      )}

      <div className="price-list-table-wrapper">
        <table className="price-list-table">
          <thead>
            <tr>
              <th scope="col">{renderSortButton("Producto", "name")}</th>

              <th scope="col">{renderSortButton("Precio", "price")}</th>

              {isLoggedIn && (
                <>
                  <th scope="col">
                    {renderSortButton("Costo", "cost")}
                  </th>

                  <th scope="col">
                    {renderSortButton("Ganancia", "profit")}
                  </th>

                  <th scope="col">
                    {renderSortButton("Recargo", "markup")}
                  </th>

                  <th scope="col">
                    {renderSortButton("Margen", "margin")}
                  </th>
                </>
              )}
            </tr>
          </thead>

          <tbody>
            {filteredCakes.length === 0 ? (
              <tr>
                <td
                  colSpan={isLoggedIn ? 6 : 2}
                  className="price-list-empty"
                >
                  {searchTerm
                    ? "No encontramos productos con esa búsqueda."
                    : "Todavía no hay productos disponibles."}
                </td>
              </tr>
            ) : (
              filteredCakes.map((cake) => {
                const ingredientCost = calculateIngredientCost(cake);
                const profitDifference = calculateProfitDifference(cake);
                const markupPercentage = calculateMarkupPercentage(cake);
                const profitMargin = calculateProfitMargin(cake);
                const profitabilityClass =
                  getProfitabilityClass(profitMargin);

                return (
                  <tr key={cake._id} className="price-list-row">
                    <td className="price-list-name">
                      <span>{cake.name}</span>

                      {isLoggedIn && (
                        <Link
                          to={`/editar-receta/${cake._id}`}
                          className="price-list-edit-recipe"
                          aria-label={`Editar receta ${cake.name}`}
                          title="Editar receta"
                        >
                          ✏
                        </Link>
                      )}
                    </td>

                    <td className="price-list-sale-price">
                      {isLoggedIn && editingPrice === cake._id ? (
                        <div className="price-edit-container">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={editedPrice}
                            onChange={(event) =>
                              setEditedPrice(event.target.value)
                            }
                            aria-label={`Nuevo precio de ${cake.name}`}
                            autoFocus
                          />

                          <button
                            type="button"
                            className="price-save-button"
                            onClick={() => handleSavePrice(cake)}
                            disabled={savingPrice}
                          >
                            {savingPrice ? "Guardando..." : "Guardar"}
                          </button>

                          <button
                            type="button"
                            className="price-cancel-button"
                            onClick={handleCancelEdit}
                            disabled={savingPrice}
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : isLoggedIn ? (
                        <button
                          type="button"
                          className="editable-price"
                          onClick={() => handleEditPrice(cake)}
                          title="Modificar precio"
                        >
                          {formatMoney(Number(cake.price))}
                          <span aria-hidden="true"> ✎</span>
                        </button>
                      ) : (
                        <span>{formatMoney(Number(cake.price))}</span>
                      )}
                    </td>

                    {isLoggedIn && (
                      <>
                        <td className="price-list-cost">
                          {formatMoney(ingredientCost)}
                        </td>

                        <td
                          className={`price-list-profit ${
                            profitDifference === null
                              ? ""
                              : profitDifference >= 0
                                ? "is-positive"
                                : "is-negative"
                          }`}
                        >
                          {formatMoney(profitDifference)}
                        </td>

                        <td className="price-list-markup">
                          {formatPercentage(markupPercentage)}
                        </td>

                        <td className="price-list-percentage">
                          <span
                            className={`profitability-indicator ${profitabilityClass}`}
                            title="Margen sobre el precio de venta"
                          >
                            {formatPercentage(profitMargin)}
                          </span>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p className="price-list-footer">
        Los precios están expresados en pesos argentinos.
      </p>
    </main>
  );
}
