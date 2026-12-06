import React, { useEffect, useState } from "react";
import IngredientTable from "./IngredientTable";
import EditIngredientModal from "./EditIngredientModal";
import { getAll } from "../../api/ingredient.api";
import "./stock.css";

export default function Stock() {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selectedIngredient, setSelectedIngredient] = useState(null);

  const loadIngredients = async () => {
    try {
      setLoadError(false);
      const data = await getAll({ includeArchived: true });
      setIngredients(data);
    } catch (error) {
      console.error("Error al cargar ingredientes:", error);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIngredients();
  }, []);

  return (
    <main className="ingredients-page">
      <section className="ingredients-list-container">
        <header className="ingredients-page-header">
          <div>
            <span className="ingredients-eyebrow">Mi emprendimiento</span>
            <h1 className="ingredients-list-title">Mi stock</h1>
            <p className="ingredients-page-description">
              Administrá ingredientes, precios, historial y estado de uso.
            </p>
          </div>
          <div className="ingredients-header-count">
            <span>{ingredients.filter((item) => item.isActive !== false).length}</span>
            <small>activos</small>
          </div>
        </header>

        {loading ? (
          <div className="ingredients-state">
            <span className="ingredients-loader" />
            <p>Cargando ingredientes...</p>
          </div>
        ) : loadError ? (
          <div className="ingredients-state ingredients-state-error">
            <p>No se pudieron cargar los ingredientes.</p>
            <button type="button" onClick={loadIngredients}>Reintentar</button>
          </div>
        ) : (
          <IngredientTable
            ingredients={ingredients}
            setIngredients={setIngredients}
            onEdit={setSelectedIngredient}
          />
        )}
      </section>

      {selectedIngredient && (
        <EditIngredientModal
          ingredient={selectedIngredient}
          setIngredients={setIngredients}
          onClose={() => setSelectedIngredient(null)}
        />
      )}
    </main>
  );
}
