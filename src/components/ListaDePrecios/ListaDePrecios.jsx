import React, { useMemo, useState } from "react";
import "./listaDePrecios.css";
import { API_URL } from "../../api/config.js";
import { Link } from "react-router-dom";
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

const calculateProfitPercentage = (cake) => {
  const cost = calculateIngredientCost(cake);
  const price = Number(cake?.price);

  if (cost === null || cost <= 0 || !Number.isFinite(price)) {
    return null;
  }

  return ((price - cost) / cost) * 100;
};
const formatMoney = (value) => {
  if (value === null || !Number.isFinite(value)) return "—";

  return `$${value.toFixed(2)}`;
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

  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });

  const handleSort = (key) => {
    setSortConfig((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  };

  const getSortValue = (cake, key) => {
    switch (key) {
      case "name":
        return cake.name || "";

      case "price":
        return Number(cake.price) || 0;

      case "listprice":
        return calculateIngredientCost(cake);

      case "profitdifference":
        return calculateProfitDifference(cake);

      case "profit":
        return calculateProfitPercentage(cake);

      default:
        return "";
    }
  };

  const sortedCakes = useMemo(() => {
    const result = [...cakes];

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

      return sortConfig.direction === "asc" ? comparison : -comparison;
    });

    return result;
  }, [cakes, sortConfig]);

  const filteredCakes = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return sortedCakes.filter((cake) =>
      (cake.name || "").toLowerCase().includes(normalizedSearch),
    );
  }, [sortedCakes, searchTerm]);

  const sortIndicator = (key) => {
    if (sortConfig.key !== key) return "";

    return sortConfig.direction === "asc" ? " ↑" : " ↓";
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
        },
      );

      if (!response.ok) {
        throw new Error(
          `No se pudo actualizar el precio. Código: ${response.status}`,
        );
      }

      const updatedCake = await response.json();

      const cakeToUpdate =
        updatedCake && updatedCake._id
          ? updatedCake
          : { ...cake, price: newPrice };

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

  if (cakesLoading) {
    return (
      <div className="price-list-container">
        <h2 className="price-list-title text-center">Lista de Precios</h2>
        <p>Cargando productos...</p>
      </div>
    );
  }

  return (
    <div className="price-list-container">
      <h2 className="price-list-title text-center">Lista de Precios</h2>

      <div className="search-input">
        <input
          type="text"
          placeholder="Buscar productos... 🔎"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>

      <div className="price-list-table-wrapper">
        <table className="price-list-table">
          <thead>
            <tr>
              <th onClick={() => handleSort("name")}>
                Nombre{sortIndicator("name")}
              </th>

              <th onClick={() => handleSort("price")}>
                Precio{sortIndicator("price")}
              </th>

              {isLoggedIn && (
                <>
                  <th onClick={() => handleSort("listprice")}>
                    Precio Lista{sortIndicator("listprice")}
                  </th>

                  <th onClick={() => handleSort("profitdifference")}>
                    Dif. Ganada{sortIndicator("profitdifference")}
                  </th>

                  <th onClick={() => handleSort("profit")}>
                    % Ganancia{sortIndicator("profit")}
                  </th>
                </>
              )}
            </tr>
          </thead>

          <tbody>
            {filteredCakes.length === 0 ? (
              <tr>
                <td colSpan={isLoggedIn ? 5 : 2}>
                  No se encontraron productos.
                </td>
              </tr>
            ) : (
              filteredCakes.map((cake) => {
                const ingredientCost = calculateIngredientCost(cake);

                const profitDifference = calculateProfitDifference(cake);

                const profitPercentage = calculateProfitPercentage(cake);

                return (
                  <tr key={cake._id} className="tabla-row">
                    <td className="name-column">
                      {cake.name}

                      {isLoggedIn && (
                        <Link
                          to={`/editar-receta/${cake._id}`}
                          className="edit-button"
                          aria-label={`Editar receta ${cake.name}`}
                        >
                          ✏️
                        </Link>
                      )}
                    </td>

                    <td className="price-column">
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
                          />

                          <button
                            type="button"
                            onClick={() => handleSavePrice(cake)}
                            disabled={savingPrice}
                          >
                            {savingPrice ? "Guardando..." : "Guardar"}
                          </button>

                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            disabled={savingPrice}
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <span
                          className={isLoggedIn ? "editable-price" : ""}
                          onClick={() => isLoggedIn && handleEditPrice(cake)}
                        >
                          {formatMoney(Number(cake.price))}
                        </span>
                      )}
                    </td>

                    {isLoggedIn && (
                      <>
                        <td>{formatMoney(ingredientCost)}</td>

                        <td>{formatMoney(profitDifference)}</td>

                        <td>
                          {profitPercentage === null
                            ? "—"
                            : `${profitPercentage.toFixed(2)}%`}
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
    </div>
  );
}
