
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import "./form-recipes.css";
import * as ingredientApi from "../../api/ingredient.api";
import * as recipeApi from "../../api/recipe.api";

const STAGES = [
  "masa",
  "bizcochuelo",
  "relleno",
  "salsa",
  "cobertura",
  "decoracion",
  "terminacion",
  "otro",
];

const STAGE_LABELS = {
  masa: "Masa",
  bizcochuelo: "Bizcochuelo",
  relleno: "Relleno",
  salsa: "Salsa",
  cobertura: "Cobertura",
  decoracion: "Decoración",
  terminacion: "Terminación",
  otro: "Otro",
};

const INITIAL_CAKE_DATA = {
  name: "",
  description: "",
  price: "",
  ofer: false,
  image: "",
  ingredients: [],
  discountRate: 0,
  category: "",
  yieldQuantity: 1,
  yieldUnit: "unidad",
  yieldName: "",
  carousel: false,
  outstanding: false,
};

const createEmptyStages = () =>
  Object.fromEntries(STAGES.map((stage) => [stage, []]));

const getCompatibleUnits = (baseUnit) => {
  const units = {
    kg: ["kg", "g"],
    g: ["g", "kg"],
    l: ["l", "ml"],
    ml: ["ml", "l"],
    unidad: ["unidad"],
  };

  return units[baseUnit] || [];
};

const getUnitLabel = (unit) => {
  const labels = {
    kg: "Kilogramos (kg)",
    g: "Gramos (g)",
    l: "Litros (l)",
    ml: "Mililitros (ml)",
    unidad: "Unidad",
  };

  return labels[unit] || unit;
};

const CakeForm = () => {
  const navigate = useNavigate();

  const [cakeData, setCakeData] = useState(INITIAL_CAKE_DATA);
  const [ingredientsByStage, setIngredientsByStage] = useState(
    createEmptyStages,
  );
  const [ingredientList, setIngredientList] = useState([]);
  const [activeStages, setActiveStages] = useState(new Set());
  const [activeStageForms, setActiveStageForms] = useState(new Set());
  const [stageToAdd, setStageToAdd] = useState("");

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [isLoadingIngredients, setIsLoadingIngredients] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadIngredients = async () => {
      try {
        setIsLoadingIngredients(true);
        const data = await ingredientApi.getAll();

        if (isMounted) {
          setIngredientList(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Error al obtener los ingredientes:", error);

        if (isMounted) {
          setLoadError("No se pudieron cargar los ingredientes.");
        }
      } finally {
        if (isMounted) {
          setIsLoadingIngredients(false);
        }
      }
    };

    loadIngredients();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleCakeChange = (e) => {
    const { name, value, type, checked } = e.target;

    setCakeData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      Swal.fire({
        title: "Archivo no válido",
        text: "Seleccioná un archivo de imagen.",
        icon: "warning",
        confirmButtonColor: "#c90402",
      });
      e.target.value = "";
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleAddStage = () => {
    if (!stageToAdd) return;

    setActiveStages((previous) => new Set([...previous, stageToAdd]));
    setStageToAdd("");
  };

  const handleRemoveStage = async (stage) => {
    const result = await Swal.fire({
      title: `¿Eliminar la etapa ${STAGE_LABELS[stage]}?`,
      text: "También se eliminarán los ingredientes asociados a esta etapa.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#c90402",
    });

    if (!result.isConfirmed) return;

    setIngredientsByStage((previous) => ({
      ...previous,
      [stage]: [],
    }));

    setActiveStages((previous) => {
      const next = new Set(previous);
      next.delete(stage);
      return next;
    });

    setActiveStageForms((previous) => {
      const next = new Set(previous);
      next.delete(stage);
      return next;
    });
  };

  const handleAddIngredientToStage = (stage, ingredientId) => {
    const currentIngredients = ingredientsByStage[stage] || [];

    if (
      currentIngredients.some(
        (item) => String(item.ingredient) === String(ingredientId),
      )
    ) {
      return;
    }

    const ingredientDetail = ingredientList.find(
      (item) => String(item._id) === String(ingredientId),
    );

    if (!ingredientDetail) return;

    setIngredientsByStage((previous) => ({
      ...previous,
      [stage]: [
        ...(previous[stage] || []),
        {
          ingredient: ingredientId,
          quantity: 0,
          quantityUnit: ingredientDetail.unit,
          stage,
        },
      ],
    }));
  };

  const handleQuantityChange = (stage, ingredientId, quantity) => {
    setIngredientsByStage((previous) => ({
      ...previous,
      [stage]: previous[stage].map((item) =>
        String(item.ingredient) === String(ingredientId)
          ? { ...item, quantity }
          : item,
      ),
    }));
  };

  const handleQuantityUnitChange = (stage, ingredientId, quantityUnit) => {
    setIngredientsByStage((previous) => ({
      ...previous,
      [stage]: previous[stage].map((item) =>
        String(item.ingredient) === String(ingredientId)
          ? { ...item, quantityUnit }
          : item,
      ),
    }));
  };

  const handleRemoveIngredientFromStage = (stage, ingredientId) => {
    setIngredientsByStage((previous) => ({
      ...previous,
      [stage]: previous[stage].filter(
        (item) => String(item.ingredient) !== String(ingredientId),
      ),
    }));
  };

  const toggleStageForm = (stage) => {
    setActiveStageForms((previous) => {
      const next = new Set(previous);

      if (next.has(stage)) {
        next.delete(stage);
      } else {
        next.add(stage);
      }

      return next;
    });
  };

  const validateForm = () => {
    if (!cakeData.name.trim()) {
      return "Ingresá el nombre de la receta.";
    }

    if (!cakeData.description.trim()) {
      return "Ingresá una descripción.";
    }

    if (!cakeData.category.trim()) {
      return "Ingresá una categoría.";
    }

    if (cakeData.price === "" || !Number.isFinite(Number(cakeData.price)) || Number(cakeData.price) < 0) {
      return "Ingresá un precio de venta válido.";
    }

    if (
      !Number.isFinite(Number(cakeData.yieldQuantity)) ||
      Number(cakeData.yieldQuantity) <= 0
    ) {
      return "El rendimiento debe ser mayor que cero.";
    }

    if (cakeData.ofer) {
      const discount = Number(cakeData.discountRate);

      if (!Number.isFinite(discount) || discount <= 0 || discount > 100) {
        return "El descuento debe ser mayor que 0 y no superar el 100%.";
      }
    }

    for (const ingredients of Object.values(ingredientsByStage)) {
      for (const ingredient of ingredients) {
        if (!Number.isFinite(Number(ingredient.quantity)) || Number(ingredient.quantity) <= 0) {
          return "Todos los ingredientes deben tener una cantidad mayor que cero.";
        }
      }
    }

    return null;
  };

  const resetForm = () => {
    setCakeData(INITIAL_CAKE_DATA);
    setIngredientsByStage(createEmptyStages());
    setActiveStages(new Set());
    setActiveStageForms(new Set());
    setStageToAdd("");
    setImageFile(null);
    setImagePreview(null);

    const fileInput = document.getElementById("recipe-image");

    if (fileInput) fileInput.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    const validationError = validateForm();

    if (validationError) {
      Swal.fire({
        title: "Revisá los datos",
        text: validationError,
        icon: "warning",
        confirmButtonColor: "#c90402",
      });
      return;
    }

    const allIngredients = Object.entries(ingredientsByStage).flatMap(
      ([stage, ingredients]) =>
        ingredients.map((ingredient) => ({
          ingredient: ingredient.ingredient,
          quantity: Number(ingredient.quantity),
          quantityUnit: ingredient.quantityUnit,
          stage,
        })),
    );

    const formData = new FormData();

    formData.append("name", cakeData.name.trim());
    formData.append("description", cakeData.description.trim());
    formData.append("category", cakeData.category.trim());
    formData.append("price", Number(cakeData.price));
    formData.append("discountRate", cakeData.ofer ? Number(cakeData.discountRate) : 0);
    formData.append("ofer", cakeData.ofer);
    formData.append("carousel", cakeData.carousel);
    formData.append("outstanding", cakeData.outstanding);
    formData.append("ingredients", JSON.stringify(allIngredients));
    formData.append("yieldQuantity", Number(cakeData.yieldQuantity));
    formData.append("yieldUnit", cakeData.yieldUnit);
    formData.append("yieldName", cakeData.yieldName.trim());

    if (imageFile) {
      formData.append("image", imageFile);
    }

    try {
      setIsSubmitting(true);

      await recipeApi.create(formData);

      await Swal.fire({
        title: "Receta creada",
        text: "La receta se guardó correctamente.",
        icon: "success",
        confirmButtonColor: "#c90402",
      });

      resetForm();
      navigate("/recipes");
    } catch (error) {
      console.error("Error al agregar la receta:", error);

      Swal.fire({
        title: "No se pudo guardar la receta",
        text: "Ocurrió un error al guardar los datos. Revisá la información e intentá nuevamente.",
        icon: "error",
        confirmButtonColor: "#c90402",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="recipe-form-page">
      <div className="recipe-form-container">
        <header className="recipe-form-heading">
          <span className="recipe-form-eyebrow">GESTIÓN DE RECETAS</span>
          <h1>Crear receta</h1>
          <p>
            Cargá los datos del producto, definí su rendimiento y organizá los
            ingredientes por etapa de elaboración.
          </p>
        </header>

        {loadError && (
          <div className="recipe-form-alert">
            {loadError} Podés continuar, pero no podrás agregar ingredientes
            hasta resolver el problema.
          </div>
        )}

        <form className="recipe-form" onSubmit={handleSubmit}>
          <section className="recipe-form-section">
            <div className="recipe-section-heading">
              <span className="recipe-section-number">01</span>
              <div>
                <h2>Información general</h2>
                <p>Datos principales para identificar el producto.</p>
              </div>
            </div>

            <div className="recipe-form-grid">
              <div className="recipe-field recipe-field-full">
                <label htmlFor="recipe-name">Nombre del producto *</label>
                <input
                  id="recipe-name"
                  type="text"
                  name="name"
                  value={cakeData.name}
                  onChange={handleCakeChange}
                  placeholder="Ej: Torta de chocolate"
                  maxLength={100}
                  required
                />
              </div>

              <div className="recipe-field recipe-field-full">
                <label htmlFor="recipe-description">Descripción *</label>
                <textarea
                  id="recipe-description"
                  name="description"
                  value={cakeData.description}
                  onChange={handleCakeChange}
                  placeholder="Describí brevemente el producto..."
                  rows={3}
                  maxLength={500}
                  required
                />
              </div>

              <div className="recipe-field">
                <label htmlFor="recipe-category">Categoría *</label>
                <input
                  id="recipe-category"
                  type="text"
                  name="category"
                  value={cakeData.category}
                  onChange={handleCakeChange}
                  placeholder="Ej: Tortas"
                  required
                />
              </div>

              <div className="recipe-field">
                <label htmlFor="recipe-price">Precio de venta *</label>
                <div className="recipe-input-prefix">
                  <span>$</span>
                  <input
                    id="recipe-price"
                    type="number"
                    name="price"
                    min="0"
                    step="0.01"
                    value={cakeData.price}
                    onChange={handleCakeChange}
                    placeholder="0,00"
                    required
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="recipe-form-section">
            <div className="recipe-section-heading">
              <span className="recipe-section-number">02</span>
              <div>
                <h2>Promoción y visibilidad</h2>
                <p>Definí cómo se mostrará el producto en la tienda.</p>
              </div>
            </div>

            <div className="recipe-options-grid">
              <label className="recipe-toggle-card">
                <input
                  type="checkbox"
                  name="ofer"
                  checked={cakeData.ofer}
                  onChange={handleCakeChange}
                />
                <span className="recipe-toggle-indicator" />
                <span>
                  <strong>Producto en oferta</strong>
                  <small>Aplicar un descuento al precio publicado.</small>
                </span>
              </label>

              <label className="recipe-toggle-card">
                <input
                  type="checkbox"
                  name="carousel"
                  checked={cakeData.carousel}
                  onChange={handleCakeChange}
                />
                <span className="recipe-toggle-indicator" />
                <span>
                  <strong>Mostrar en carrusel</strong>
                  <small>Incluir el producto en la portada.</small>
                </span>
              </label>

              <label className="recipe-toggle-card">
                <input
                  type="checkbox"
                  name="outstanding"
                  checked={cakeData.outstanding}
                  onChange={handleCakeChange}
                />
                <span className="recipe-toggle-indicator" />
                <span>
                  <strong>Producto destacado</strong>
                  <small>Mostrarlo en la sección de destacados.</small>
                </span>
              </label>
            </div>

            {cakeData.ofer && (
              <div className="recipe-field recipe-discount-field">
                <label htmlFor="recipe-discount">Descuento (%) *</label>
                <input
                  id="recipe-discount"
                  type="number"
                  name="discountRate"
                  min="0.01"
                  max="100"
                  step="0.01"
                  value={cakeData.discountRate}
                  onChange={handleCakeChange}
                  required
                />
                <small>Ingresá un valor entre 0 y 100.</small>
              </div>
            )}
          </section>

          <section className="recipe-form-section">
            <div className="recipe-section-heading">
              <span className="recipe-section-number">03</span>
              <div>
                <h2>Imagen del producto</h2>
                <p>Seleccioná una fotografía para el catálogo.</p>
              </div>
            </div>

            <div className="recipe-image-upload">
              <div className="recipe-image-preview">
                {imagePreview ? (
                  <img src={imagePreview} alt="Vista previa del producto" />
                ) : (
                  <div className="recipe-image-placeholder">
                    <span>+</span>
                    <small>Vista previa</small>
                  </div>
                )}
              </div>

              <div className="recipe-image-input">
                <label htmlFor="recipe-image">Seleccionar imagen</label>
                <input
                  id="recipe-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                <small>Formatos de imagen compatibles.</small>
              </div>
            </div>
          </section>

          <section className="recipe-form-section">
            <div className="recipe-section-heading">
              <span className="recipe-section-number">04</span>
              <div>
                <h2>Rendimiento de producción</h2>
                <p>Indicá cuánto producto obtenés con esta receta.</p>
              </div>
            </div>

            <div className="recipe-form-grid">
              <div className="recipe-field">
                <label htmlFor="recipe-yield-quantity">Cantidad producida *</label>
                <input
                  id="recipe-yield-quantity"
                  type="number"
                  name="yieldQuantity"
                  min="0.01"
                  step="any"
                  value={cakeData.yieldQuantity}
                  onChange={handleCakeChange}
                  required
                />
              </div>

              <div className="recipe-field">
                <label htmlFor="recipe-yield-unit">Unidad *</label>
                <select
                  id="recipe-yield-unit"
                  name="yieldUnit"
                  value={cakeData.yieldUnit}
                  onChange={handleCakeChange}
                  required
                >
                  <option value="unidad">Unidad</option>
                  <option value="porción">Porción</option>
                  <option value="docena">Docena</option>
                  <option value="kg">Kilogramos</option>
                  <option value="g">Gramos</option>
                </select>
              </div>

              <div className="recipe-field recipe-field-full">
                <label htmlFor="recipe-yield-name">Nombre del rendimiento</label>
                <input
                  id="recipe-yield-name"
                  type="text"
                  name="yieldName"
                  value={cakeData.yieldName}
                  onChange={handleCakeChange}
                  placeholder="Ej: Budín de vainilla"
                />
              </div>
            </div>
          </section>

          <section className="recipe-form-section">
            <div className="recipe-section-heading">
              <span className="recipe-section-number">05</span>
              <div>
                <h2>Ingredientes por etapa</h2>
                <p>
                  Organizá los ingredientes según el momento en que se utilizan
                  durante la elaboración.
                </p>
              </div>
            </div>

            {isLoadingIngredients ? (
              <div className="recipe-inline-loading">
                Cargando ingredientes...
              </div>
            ) : ingredientList.length === 0 ? (
              <div className="recipe-empty-state">
                <strong>No hay ingredientes disponibles</strong>
                <p>Primero necesitás registrar ingredientes en el stock.</p>
              </div>
            ) : (
              <>
                <div className="recipe-add-stage">
                  <select
                    value={stageToAdd}
                    onChange={(e) => setStageToAdd(e.target.value)}
                    aria-label="Seleccionar etapa"
                  >
                    <option value="">Seleccionar etapa...</option>
                    {STAGES.map((stage) => (
                      <option
                        key={stage}
                        value={stage}
                        disabled={activeStages.has(stage)}
                      >
                        {STAGE_LABELS[stage]}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="recipe-button recipe-button-secondary"
                    onClick={handleAddStage}
                    disabled={!stageToAdd}
                  >
                    + Agregar etapa
                  </button>
                </div>

                <div className="recipe-stages">
                  {Array.from(activeStages).map((stage) => {
                    const stageIngredients = ingredientsByStage[stage] || [];

                    return (
                      <article className="recipe-stage" key={stage}>
                        <header className="recipe-stage-header">
                          <div>
                            <h3>{STAGE_LABELS[stage]}</h3>
                            <span>
                              {stageIngredients.length} ingredientes
                            </span>
                          </div>

                          <button
                            type="button"
                            className="recipe-text-button recipe-danger-text"
                            onClick={() => handleRemoveStage(stage)}
                          >
                            Eliminar etapa
                          </button>
                        </header>

                        {stageIngredients.length > 0 && (
                          <div className="recipe-stage-ingredients">
                            {stageIngredients.map((item) => {
                              const ingredientDetail = ingredientList.find(
                                (ingredient) =>
                                  String(ingredient._id) ===
                                  String(item.ingredient),
                              );

                              const compatibleUnits = getCompatibleUnits(
                                ingredientDetail?.unit,
                              );

                              return (
                                <div
                                  className="recipe-ingredient-row"
                                  key={item.ingredient}
                                >
                                  <div className="recipe-ingredient-name">
                                    {ingredientDetail?.name || "Ingrediente"}
                                  </div>

                                  <div className="recipe-ingredient-controls">
                                    <input
                                      type="number"
                                      min="0.01"
                                      step="any"
                                      value={item.quantity}
                                      aria-label={`Cantidad de ${ingredientDetail?.name || "ingrediente"}`}
                                      onChange={(e) =>
                                        handleQuantityChange(
                                          stage,
                                          item.ingredient,
                                          e.target.value,
                                        )
                                      }
                                      placeholder="Cantidad"
                                    />

                                    <select
                                      value={
                                        item.quantityUnit ||
                                        ingredientDetail?.unit ||
                                        ""
                                      }
                                      onChange={(e) =>
                                        handleQuantityUnitChange(
                                          stage,
                                          item.ingredient,
                                          e.target.value,
                                        )
                                      }
                                      disabled={!ingredientDetail}
                                      aria-label="Unidad de cantidad"
                                    >
                                      {compatibleUnits.map((unit) => (
                                        <option key={unit} value={unit}>
                                          {getUnitLabel(unit)}
                                        </option>
                                      ))}
                                    </select>

                                    <button
                                      type="button"
                                      className="recipe-remove-ingredient"
                                      onClick={() =>
                                        handleRemoveIngredientFromStage(
                                          stage,
                                          item.ingredient,
                                        )
                                      }
                                      aria-label="Eliminar ingrediente"
                                      title="Eliminar ingrediente"
                                    >
                                      ×
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {activeStageForms.has(stage) && (
                          <div className="recipe-stage-selector">
                            <select
                              value=""
                              onChange={(e) => {
                                if (e.target.value) {
                                  handleAddIngredientToStage(
                                    stage,
                                    e.target.value,
                                  );
                                }
                              }}
                            >
                              <option value="">Seleccionar ingrediente...</option>
                              {ingredientList.map((ingredient) => {
                                const alreadyAdded = stageIngredients.some(
                                  (item) =>
                                    String(item.ingredient) ===
                                    String(ingredient._id),
                                );

                                return (
                                  <option
                                    key={ingredient._id}
                                    value={ingredient._id}
                                    disabled={alreadyAdded}
                                  >
                                    {ingredient.name}
                                    {alreadyAdded ? " (ya agregado)" : ""}
                                  </option>
                                );
                              })}
                            </select>
                          </div>
                        )}

                        <button
                          type="button"
                          className="recipe-button recipe-button-add"
                          onClick={() => toggleStageForm(stage)}
                        >
                          {activeStageForms.has(stage)
                            ? "Cerrar selector"
                            : "+ Agregar ingrediente"}
                        </button>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </section>

          <footer className="recipe-form-footer">
            <p>Los campos marcados con * son obligatorios.</p>

            <div className="recipe-form-actions">
              <button
                type="button"
                className="recipe-button recipe-button-cancel"
                onClick={() => navigate("/recipes")}
                disabled={isSubmitting}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="recipe-button recipe-button-primary"
                disabled={isSubmitting || isLoadingIngredients}
              >
                {isSubmitting ? "Guardando..." : "Guardar receta"}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </main>
  );
};

export default CakeForm;
