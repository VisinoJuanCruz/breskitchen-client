
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import "./editrecipe.css";
import * as recipeApi from "../../api/recipe.api";
import * as ingredientApi from "../../api/ingredient.api";

const STAGES = [
  "masa",
  "bizcochuelo",
  "relleno",
  "salsa",
  "cobertura",
  "decoracion",
  "terminacion",
  "otro",
  "default",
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
  default: "General",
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

const EditRecipe = ({ onRecipeUpdated }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [cakeData, setCakeData] = useState(INITIAL_CAKE_DATA);
  const [ingredientList, setIngredientList] = useState([]);
  const [ingredientsByStage, setIngredientsByStage] = useState(
    createEmptyStages,
  );

  const [activeStages, setActiveStages] = useState(new Set());
  const [activeStageForms, setActiveStageForms] = useState(new Set());

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [isLoadingRecipe, setIsLoadingRecipe] = useState(true);
  const [isLoadingIngredients, setIsLoadingIngredients] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        setIsLoadingRecipe(true);
        setLoadError("");

        const recipe = await recipeApi.getOne(id);

        if (!isMounted) return;

        if (!recipe) {
          throw new Error("La receta no existe.");
        }

        setCakeData({
          ...INITIAL_CAKE_DATA,
          ...recipe,
          price: recipe.price ?? "",
          ofer: Boolean(recipe.ofer),
          carousel: Boolean(recipe.carousel),
          outstanding: Boolean(recipe.outstanding),
          discountRate: recipe.discountRate ?? 0,
          yieldQuantity: recipe.yieldQuantity ?? 1,
          yieldUnit: recipe.yieldUnit ?? "unidad",
          yieldName: recipe.yieldName ?? "",
        });

        const byStage = createEmptyStages();
        const stagesUsed = new Set();

        (recipe.ingredients || []).forEach((item) => {
          const ingredientDetail =
            typeof item.ingredient === "object" && item.ingredient !== null
              ? item.ingredient
              : null;

          const ingredientId = ingredientDetail
            ? ingredientDetail._id
            : item.ingredient;

          const stage = STAGE_LABELS[item.stage] ? item.stage : "default";

          if (!ingredientId) return;

          byStage[stage].push({
            ...item,
            ingredient: ingredientId,
            quantityUnit:
              item.quantityUnit || ingredientDetail?.unit || "",
            stage,
          });

          stagesUsed.add(stage);
        });

        setIngredientsByStage(byStage);
        setActiveStages(stagesUsed);
      } catch (error) {
        console.error("Error al obtener la receta:", error);

        if (isMounted) {
          setLoadError(
            "No se pudo cargar la receta. Verificá que exista e intentá nuevamente.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingRecipe(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [id]);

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

  const handleAddStage = (stage) => {
    if (!stage) return;

    setActiveStages((previous) => new Set([...previous, stage]));
    setActiveStageForms((previous) => new Set([...previous, stage]));
  };

  const handleToggleStageForm = (stage) => {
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

  const handleRemoveStage = async (stage) => {
    const result = await Swal.fire({
      title: `¿Eliminar la etapa ${STAGE_LABELS[stage]}?`,
      text: "También se eliminarán todos los ingredientes asociados a esta etapa.",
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

    if (
      cakeData.price === "" ||
      !Number.isFinite(Number(cakeData.price)) ||
      Number(cakeData.price) < 0
    ) {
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
        if (
          !Number.isFinite(Number(ingredient.quantity)) ||
          Number(ingredient.quantity) <= 0
        ) {
          return "Todos los ingredientes deben tener una cantidad mayor que cero.";
        }
      }
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting || isLoadingRecipe) return;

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

    const confirmEdit = await Swal.fire({
      title: "¿Modificar esta receta?",
      text: "Los cambios se guardarán de forma permanente.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, modificar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#c90402",
    });

    if (!confirmEdit.isConfirmed) return;

    const allIngredients = Object.entries(ingredientsByStage).flatMap(
      ([stage, ingredients]) =>
        ingredients.map((item) => {
          const ingredientId =
            typeof item.ingredient === "object" && item.ingredient !== null
              ? item.ingredient._id
              : item.ingredient;

          const ingredientDetail = ingredientList.find(
            (ingredient) =>
              String(ingredient._id) === String(ingredientId),
          );

          return {
            _id: item._id,
            ingredient: ingredientId,
            quantity: Number(item.quantity),
            quantityUnit: item.quantityUnit || ingredientDetail?.unit,
            stage,
          };
        }),
    );

    const formData = new FormData();

    formData.append("name", cakeData.name.trim());
    formData.append("description", cakeData.description.trim());
    formData.append("price", Number(cakeData.price));
    formData.append(
      "discountRate",
      cakeData.ofer ? Number(cakeData.discountRate) : 0,
    );
    formData.append("ofer", cakeData.ofer);
    formData.append("category", cakeData.category.trim());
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

      await recipeApi.update(id, formData);

      if (typeof onRecipeUpdated === "function") {
        await onRecipeUpdated();
      }

      await Swal.fire({
        title: "Receta modificada",
        text: "Los cambios se guardaron correctamente.",
        icon: "success",
        confirmButtonColor: "#c90402",
      });

      navigate("/recipes");
    } catch (error) {
      console.error("Error al editar la receta:", error);

      Swal.fire({
        title: "No se pudo modificar la receta",
        text: "La solicitud no pudo completarse. Revisá los datos e intentá nuevamente.",
        icon: "error",
        confirmButtonColor: "#c90402",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteRecipe = async () => {
    if (isDeleting || isSubmitting) return;

    const confirmDelete = await Swal.fire({
      title: "¿Eliminar esta receta?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#c90402",
    });

    if (!confirmDelete.isConfirmed) return;

    try {
      setIsDeleting(true);

      await recipeApi.remove(id);

      await Swal.fire({
        title: "Receta eliminada",
        text: "La receta se eliminó correctamente.",
        icon: "success",
        confirmButtonColor: "#c90402",
      });

      if (typeof onRecipeUpdated === "function") {
        await onRecipeUpdated();
      }

      navigate("/recipes");
    } catch (error) {
      console.error("Error al eliminar la receta:", error);

      Swal.fire({
        title: "No se pudo eliminar la receta",
        text: "Ocurrió un error al intentar eliminarla.",
        icon: "error",
        confirmButtonColor: "#c90402",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoadingRecipe) {
    return (
      <main className="recipe-form-page">
        <div className="recipe-form-container">
          <div className="recipe-page-loading">Cargando receta...</div>
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="recipe-form-page">
        <div className="recipe-form-container">
          <div className="recipe-load-error">
            <h2>No se pudo abrir la receta</h2>
            <p>{loadError}</p>
            <button
              type="button"
              className="recipe-button recipe-button-primary"
              onClick={() => navigate("/recipes")}
            >
              Volver a recetas
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="recipe-form-page">
      <div className="recipe-form-container">
        <header className="recipe-form-heading">
          <span className="recipe-form-eyebrow">GESTIÓN DE RECETAS</span>
          <h1>Editar receta</h1>
          <p>
            Actualizá la información del producto, su rendimiento y los
            ingredientes utilizados.
          </p>
        </header>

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
                  rows={3}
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
                <p>Configuración de publicación del producto.</p>
              </div>
            </div>

            <div className="recipe-options-grid">
              <label className="recipe-toggle-card">
                <input
                  type="checkbox"
                  name="ofer"
                  checked={Boolean(cakeData.ofer)}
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
                  checked={Boolean(cakeData.carousel)}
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
                  checked={Boolean(cakeData.outstanding)}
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
              </div>
            )}
          </section>

          <section className="recipe-form-section">
            <div className="recipe-section-heading">
              <span className="recipe-section-number">03</span>
              <div>
                <h2>Imagen del producto</h2>
                <p>Podés conservar la imagen actual o seleccionar otra.</p>
              </div>
            </div>

            <div className="recipe-image-upload">
              <div className="recipe-image-preview">
                {imagePreview || cakeData.image ? (
                  <img
                    src={imagePreview || cakeData.image}
                    alt={`Imagen de ${cakeData.name}`}
                  />
                ) : (
                  <div className="recipe-image-placeholder">
                    <span>+</span>
                    <small>Sin imagen</small>
                  </div>
                )}
              </div>

              <div className="recipe-image-input">
                <label htmlFor="recipe-image">Seleccionar nueva imagen</label>
                <input
                  id="recipe-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                <small>Si no seleccionás otra, se conserva la imagen actual.</small>
              </div>
            </div>
          </section>

          <section className="recipe-form-section">
            <div className="recipe-section-heading">
              <span className="recipe-section-number">04</span>
              <div>
                <h2>Rendimiento de producción</h2>
                <p>Cuánto producto obtenés con esta receta.</p>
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
                <p>Organizá los ingredientes según la elaboración.</p>
              </div>
            </div>

            {isLoadingIngredients ? (
              <div className="recipe-inline-loading">
                Cargando ingredientes...
              </div>
            ) : ingredientList.length === 0 ? (
              <div className="recipe-empty-state">
                <strong>No hay ingredientes disponibles</strong>
                <p>Registrá ingredientes en el stock para poder agregarlos.</p>
              </div>
            ) : (
              <>
                <div className="recipe-add-stage">
                  <select
                    value=""
                    onChange={(e) => handleAddStage(e.target.value)}
                    aria-label="Agregar etapa"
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
                        </header>

                        {stageIngredients.length > 0 && (
                          <div className="recipe-stage-ingredients">
                            {stageIngredients.map((item) => {
                              const ingredientId =
                                typeof item.ingredient === "object" &&
                                item.ingredient !== null
                                  ? item.ingredient._id
                                  : item.ingredient;

                              const ingredientDetail = ingredientList.find(
                                (ingredient) =>
                                  String(ingredient._id) ===
                                  String(ingredientId),
                              );

                              const compatibleUnits = getCompatibleUnits(
                                ingredientDetail?.unit,
                              );

                              return (
                                <div
                                  className="recipe-ingredient-row"
                                  key={ingredientId}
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
                                      onChange={(e) =>
                                        handleQuantityChange(
                                          stage,
                                          ingredientId,
                                          e.target.value,
                                        )
                                      }
                                      placeholder="Cantidad"
                                      aria-label="Cantidad"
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
                                          ingredientId,
                                          e.target.value,
                                        )
                                      }
                                      disabled={!ingredientDetail}
                                      aria-label="Unidad"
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
                                          ingredientId,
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
                                    String(
                                      typeof item.ingredient === "object"
                                        ? item.ingredient?._id
                                        : item.ingredient,
                                    ) === String(ingredient._id),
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

                        <div className="recipe-stage-actions">
                          <button
                            type="button"
                            className="recipe-button recipe-button-add"
                            onClick={() => handleToggleStageForm(stage)}
                          >
                            {activeStageForms.has(stage)
                              ? "Cerrar selector"
                              : "+ Agregar ingrediente"}
                          </button>

                          <button
                            type="button"
                            className="recipe-button recipe-button-remove-stage"
                            onClick={() => handleRemoveStage(stage)}
                          >
                            Eliminar etapa
                          </button>
                        </div>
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
                disabled={isSubmitting || isDeleting}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="recipe-button recipe-button-primary"
                disabled={isSubmitting || isDeleting}
              >
                {isSubmitting ? "Guardando..." : "Guardar cambios"}
              </button>

              <button
                type="button"
                className="recipe-button recipe-button-delete"
                onClick={handleDeleteRecipe}
                disabled={isSubmitting || isDeleting}
              >
                {isDeleting ? "Eliminando..." : "Eliminar receta"}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </main>
  );
};

export default EditRecipe;
