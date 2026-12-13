import { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";

import * as categoryApi from "../../api/category.api";
import * as productApi from "../../api/product.api";

import "./catalog-admin.css";

const EMPTY_CATEGORY = {
  name: "",
  description: "",
  sortOrder: 0,
};

const EMPTY_PRODUCT = {
  name: "",
  description: "",
  category: "",
  price: 0,
  wholesalePrice: "",
  discountRate: 0,
  ofer: false,
  carousel: false,
  outstanding: false,
  image: "",
  imagePublicId: "",
};

function CatalogAdmin() {
  const [activeTab, setActiveTab] = useState("products");

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY);
  const [editingCategoryId, setEditingCategoryId] = useState(null);

  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [editingProductId, setEditingProductId] = useState(null);
  const [originalProductCategoryId, setOriginalProductCategoryId] =
    useState(null);
  const [productSearch, setProductSearch] = useState("");
  const [productStatusFilter, setProductStatusFilter] = useState("all");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");

  const [productImageFile, setProductImageFile] = useState(null);
  const [productImagePreview, setProductImagePreview] = useState("");

  const handleProductImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      Swal.fire({
        title: "Archivo no válido",
        text: "Seleccioná un archivo de imagen.",
        icon: "warning",
        confirmButtonColor: "#c90402",
      });

      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({
        title: "Imagen demasiado grande",
        text: "El tamaño máximo permitido es 5 MB.",
        icon: "warning",
        confirmButtonColor: "#c90402",
      });

      event.target.value = "";
      return;
    }

    setProductImageFile(file);
    setProductImagePreview(URL.createObjectURL(file));
  };

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [categoriesData, productsData] = await Promise.all([
        categoryApi.getAdminAll(),
        productApi.getAdminAll(),
      ]);

      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      setProducts(Array.isArray(productsData) ? productsData : []);
    } catch (err) {
      console.error("Error al cargar el catálogo administrativo:", err);
      setError(err.message || "No se pudo cargar el catálogo.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (productImagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(productImagePreview);
      }
    };
  }, [productImagePreview]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const activeCategories = useMemo(
    () => categories.filter((category) => category.isActive),
    [categories],
  );

  const filteredProducts = useMemo(() => {
    const search = productSearch.trim().toLowerCase();

    return products.filter((product) => {
      const categoryName = product.category?.name || "Sin categoría";

      const matchesSearch =
        !search ||
        product.name?.toLowerCase().includes(search) ||
        product.description?.toLowerCase().includes(search) ||
        categoryName.toLowerCase().includes(search);

      const matchesStatus =
        productStatusFilter === "all" ||
        (productStatusFilter === "active" && product.isActive) ||
        (productStatusFilter === "inactive" && !product.isActive);

      const matchesCategory =
        productCategoryFilter === "all" ||
        String(product.category?._id || product.category) ===
          productCategoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [products, productSearch, productStatusFilter, productCategoryFilter]);

  // =====================================================
  // CATEGORÍAS
  // =====================================================

  const resetCategoryForm = () => {
    setCategoryForm(EMPTY_CATEGORY);
    setEditingCategoryId(null);
  };

  const handleCategorySubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    const payload = {
      name: categoryForm.name.trim(),
      description: categoryForm.description.trim(),
      sortOrder: Number(categoryForm.sortOrder),
    };

    if (!payload.name || !Number.isFinite(payload.sortOrder)) {
      await Swal.fire({
        title: "Datos inválidos",
        text: "Ingresá un nombre y un orden válido.",
        icon: "warning",
        confirmButtonColor: "#c90402",
      });
      return;
    }

    setSaving(true);

    try {
      if (editingCategoryId) {
        await categoryApi.update(editingCategoryId, payload);
      } else {
        await categoryApi.create(payload);
      }

      await loadCatalog();
      resetCategoryForm();

      await Swal.fire({
        title: editingCategoryId ? "Categoría actualizada" : "Categoría creada",
        text: "Los cambios se guardaron correctamente.",
        icon: "success",
        confirmButtonColor: "#c90402",
      });
    } catch (err) {
      await Swal.fire({
        title: "No se pudo guardar",
        text: err.message,
        icon: "error",
        confirmButtonColor: "#c90402",
      });
    } finally {
      setSaving(false);
    }
  };

  const startEditCategory = (category) => {
    setCategoryForm({
      name: category.name || "",
      description: category.description || "",
      sortOrder: category.sortOrder ?? 0,
    });

    setEditingCategoryId(category._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCategoryStatus = async (category) => {
    const nextStatus = !category.isActive;

    const confirmation = await Swal.fire({
      title: nextStatus ? "¿Activar categoría?" : "¿Archivar categoría?",
      text: nextStatus
        ? `La categoría "${category.name}" volverá a estar disponible.`
        : `Se intentará archivar "${category.name}". No se puede archivar si tiene productos activos.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: nextStatus ? "Activar" : "Archivar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#c90402",
    });

    if (!confirmation.isConfirmed) return;

    try {
      await categoryApi.updateStatus(category._id, nextStatus);
      await loadCatalog();

      await Swal.fire({
        title: "Estado actualizado",
        icon: "success",
        confirmButtonColor: "#c90402",
      });
    } catch (err) {
      await Swal.fire({
        title: "No se pudo cambiar el estado",
        text: err.message,
        icon: "error",
        confirmButtonColor: "#c90402",
      });
    }
  };

  // =====================================================
  // PRODUCTOS
  // =====================================================

  const resetProductForm = () => {
    setProductForm(EMPTY_PRODUCT);
    setEditingProductId(null);

    setProductImageFile(null);
    setProductImagePreview("");

    const fileInput = document.getElementById("product-image-input");
    if (fileInput) fileInput.value = "";
  };

  
const handleProductSubmit = async (event) => {
  event.preventDefault();

  if (saving) return;

  if (!editingProductId && !productImageFile) {
    await Swal.fire({
      title: "Falta la imagen",
      text: "Seleccioná una imagen para el producto.",
      icon: "warning",
      confirmButtonColor: "#c90402",
    });
    return;
  }

  const payload = {
    name: productForm.name.trim(),
    description: productForm.description.trim(),
    category: productForm.category,
    price: Number(productForm.price),
    ...(productForm.wholesalePrice !== "" && productForm.wholesalePrice !== null
      ? { wholesalePrice: Number(productForm.wholesalePrice) }
      : {}),
    discountRate: Number(productForm.discountRate),
    ofer: Boolean(productForm.ofer),
    carousel: Boolean(productForm.carousel),
    outstanding: Boolean(productForm.outstanding),
  };

  if (!payload.name || !payload.category) {
    await Swal.fire({
      title: "Datos incompletos",
      text: "El nombre y la categoría son obligatorios.",
      icon: "warning",
      confirmButtonColor: "#c90402",
    });
    return;
  }

  if (
    !Number.isFinite(payload.price) ||
    payload.price < 0 ||
    (payload.wholesalePrice !== undefined &&
      (!Number.isFinite(payload.wholesalePrice) || payload.wholesalePrice < 0)) ||
    !Number.isFinite(payload.discountRate) ||
    payload.discountRate < 0 ||
    payload.discountRate > 100
  ) {
    await Swal.fire({
      title: "Valores inválidos",
      text: "El precio no puede ser negativo y el descuento debe estar entre 0 y 100.",
      icon: "warning",
      confirmButtonColor: "#c90402",
    });
    return;
  }

  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    formData.append(key, String(value));
  });

  if (productImageFile) {
    formData.append("image", productImageFile);
  }

  setSaving(true);

  try {
    if (editingProductId) {
      await productApi.update(editingProductId, formData);
    } else {
      await productApi.create(formData);
    }

    await loadCatalog();
    resetProductForm();

    await Swal.fire({
      title: editingProductId
        ? "Producto actualizado"
        : "Producto creado",
      text: "Los cambios se guardaron correctamente.",
      icon: "success",
      confirmButtonColor: "#c90402",
    });
  } catch (err) {
    await Swal.fire({
      title: "No se pudo guardar",
      text: err.message,
      icon: "error",
      confirmButtonColor: "#c90402",
    });
  } finally {
    setSaving(false);
  }
};


  const startEditProduct = (product) => {
    setProductForm({
      name: product.name || "",
      description: product.description || "",
      category: product.category?._id || product.category || "",
      price: product.price ?? 0,
      wholesalePrice: product.wholesalePrice ?? "",
      discountRate: product.discountRate ?? 0,
      ofer: Boolean(product.ofer),
      carousel: Boolean(product.carousel),
      outstanding: Boolean(product.outstanding),
      image: product.image || "",
      imagePublicId: product.imagePublicId || "",
    });

    setEditingProductId(product._id);
    setOriginalProductCategoryId(
      product.category?._id || product.category || null,
    );
    setProductImageFile(null);
    setProductImagePreview(product.image || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleProductStatus = async (product) => {
    const nextStatus = !product.isActive;

    const confirmation = await Swal.fire({
      title: nextStatus ? "¿Activar producto?" : "¿Archivar producto?",
      text: nextStatus
        ? `"${product.name}" volverá a aparecer en el catálogo público si su categoría está activa.`
        : `"${product.name}" dejará de aparecer en el catálogo público.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: nextStatus ? "Activar" : "Archivar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#c90402",
    });

    if (!confirmation.isConfirmed) return;

    try {
      await productApi.updateStatus(product._id, nextStatus);
      await loadCatalog();

      await Swal.fire({
        title: "Estado actualizado",
        icon: "success",
        confirmButtonColor: "#c90402",
      });
    } catch (err) {
      await Swal.fire({
        title: "No se pudo cambiar el estado",
        text: err.message,
        icon: "error",
        confirmButtonColor: "#c90402",
      });
    }
  };

  if (loading) {
    return (
      <main className="catalog-admin">
        <p className="catalog-admin-status">Cargando catálogo...</p>
      </main>
    );
  }

  return (
    <main className="catalog-admin">
      <header className="catalog-admin-header">
        <span className="catalog-admin-eyebrow">Mi emprendimiento</span>
        <h1>Administrar catálogo</h1>
        <p>Gestioná las categorías y los productos de Breskitchen.</p>
      </header>

      {error && (
        <div className="catalog-admin-error">
          <p>{error}</p>
          <button type="button" onClick={loadCatalog}>
            Reintentar
          </button>
        </div>
      )}

      <div className="catalog-admin-tabs">
        <button
          type="button"
          className={activeTab === "products" ? "active" : ""}
          onClick={() => setActiveTab("products")}
        >
          Productos ({products.length})
        </button>

        <button
          type="button"
          className={activeTab === "categories" ? "active" : ""}
          onClick={() => setActiveTab("categories")}
        >
          Categorías ({categories.length})
        </button>
      </div>

      {/* =================================================
          CATEGORÍAS
      ================================================= */}

      {activeTab === "categories" && (
        <section className="catalog-admin-section">
          <form className="catalog-admin-form" onSubmit={handleCategorySubmit}>
            <div className="catalog-admin-section-heading">
              <div>
                <h2>
                  {editingCategoryId ? "Editar categoría" : "Nueva categoría"}
                </h2>
                <p>
                  Las categorías archivadas no aparecen en el catálogo público.
                </p>
              </div>
            </div>

            <div className="catalog-admin-form-grid">
              <label>
                Nombre
                <input
                  type="text"
                  value={categoryForm.name}
                  maxLength={80}
                  onChange={(event) =>
                    setCategoryForm((previous) => ({
                      ...previous,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Ej. Tortas"
                  required
                />
              </label>

              <label>
                Orden de aparición
                <input
                  type="number"
                  value={categoryForm.sortOrder}
                  onChange={(event) =>
                    setCategoryForm((previous) => ({
                      ...previous,
                      sortOrder: event.target.value,
                    }))
                  }
                />
              </label>

              <label className="catalog-admin-full">
                Descripción
                <textarea
                  value={categoryForm.description}
                  maxLength={500}
                  rows={3}
                  onChange={(event) =>
                    setCategoryForm((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Descripción opcional"
                />
              </label>
            </div>

            <div className="catalog-admin-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? "Guardando..."
                  : editingCategoryId
                    ? "Guardar cambios"
                    : "Crear categoría"}
              </button>

              {editingCategoryId && (
                <button
                  type="button"
                  className="secondary"
                  onClick={resetCategoryForm}
                  disabled={saving}
                >
                  Cancelar edición
                </button>
              )}
            </div>
          </form>

          <div className="catalog-admin-list-heading">
            <h2>Categorías registradas</h2>
            <span>{categories.length} en total</span>
          </div>

          <div className="catalog-admin-table-wrapper">
            <table className="catalog-admin-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Orden</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {categories.map((category) => (
                  <tr key={category._id}>
                    <td>
                      <strong>{category.name}</strong>
                      {category.description && (
                        <small>{category.description}</small>
                      )}
                    </td>

                    <td>{category.sortOrder ?? 0}</td>

                    <td>
                      <span
                        className={`catalog-status ${
                          category.isActive ? "active" : "inactive"
                        }`}
                      >
                        {category.isActive ? "Activa" : "Archivada"}
                      </span>
                    </td>

                    <td>
                      <div className="catalog-row-actions">
                        <button
                          type="button"
                          className="catalog-action-edit"
                          onClick={() => startEditCategory(category)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className={
                            category.isActive
                              ? "catalog-action-disable"
                              : "catalog-action-enable"
                          }
                          onClick={() => handleCategoryStatus(category)}
                        >
                          {category.isActive ? "Archivar" : "Activar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {categories.length === 0 && (
                  <tr>
                    <td colSpan="4" className="catalog-empty-cell">
                      Todavía no hay categorías.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* =================================================
          PRODUCTOS
      ================================================= */}

      {activeTab === "products" && (
        <section className="catalog-admin-section">
          <form className="catalog-admin-form" onSubmit={handleProductSubmit}>
            <div className="catalog-admin-section-heading">
              <div>
                <h2>
                  {editingProductId ? "Editar producto" : "Nuevo producto"}
                </h2>
                <p>
                  Los productos archivados se conservan, pero no aparecen
                  públicamente.
                </p>
              </div>
            </div>

            <div className="catalog-admin-form-grid">
              <label>
                Nombre
                <input
                  type="text"
                  value={productForm.name}
                  maxLength={160}
                  onChange={(event) =>
                    setProductForm((previous) => ({
                      ...previous,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Ej. Alfajor de maicena"
                  required
                />
              </label>

              <label>
                Categoría
                <select
                  value={productForm.category}
                  onChange={(event) =>
                    setProductForm((previous) => ({
                      ...previous,
                      category: event.target.value,
                    }))
                  }
                  required
                >
                  <option value="">Seleccionar categoría</option>

                  {categories
                    .filter(
                      (category) =>
                        category.isActive ||
                        category._id === productForm.category,
                    )
                    .map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                        {!category.isActive ? " (archivada)" : ""}
                      </option>
                    ))}
                </select>
              </label>

              <label>
                Precio
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={productForm.price}
                  onChange={(event) =>
                    setProductForm((previous) => ({
                      ...previous,
                      price: event.target.value,
                    }))
                  }
                  required
                />
              </label>

              <label>
                Precio mayorista (opcional)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={productForm.wholesalePrice}
                  onChange={(event) =>
                    setProductForm((previous) => ({
                      ...previous,
                      wholesalePrice: event.target.value,
                    }))
                  }
                  placeholder="Sin configurar"
                />
              </label>

              <label>
                Descuento (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={productForm.discountRate}
                  onChange={(event) =>
                    setProductForm((previous) => ({
                      ...previous,
                      discountRate: event.target.value,
                    }))
                  }
                />
              </label>

              <label className="catalog-admin-full">
                Descripción
                <textarea
                  rows={3}
                  value={productForm.description}
                  onChange={(event) =>
                    setProductForm((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Descripción del producto"
                />
              </label>

              <div className="catalog-admin-image-upload">
  <div className="catalog-admin-image-preview">
    {productImagePreview ? (
      <img
        src={productImagePreview}
        alt="Vista previa del producto"
      />
    ) : (
      <div className="catalog-admin-image-placeholder">
        <span>+</span>
        <small>Sin imagen</small>
      </div>
    )}
  </div>

  <div className="catalog-admin-image-controls">
    <label htmlFor="product-image-input">
      {productImagePreview
        ? "Cambiar imagen"
        : "Seleccionar imagen"}
    </label>

    <input
      id="product-image-input"
      type="file"
      accept="image/*"
      onChange={handleProductImageChange}
    />

    <small>
      Formatos de imagen compatibles. Tamaño máximo: 5 MB.
    </small>

    {productImageFile && (
      <small className="catalog-admin-selected-file">
        Archivo: {productImageFile.name}
      </small>
    )}

    {editingProductId && (
      <small>
        Si no seleccionás otra imagen, se conservará la actual.
      </small>
    )}
  </div>
</div>
            </div>

            <div className="catalog-admin-checkboxes">
              <label>
                <input
                  type="checkbox"
                  checked={productForm.ofer}
                  onChange={(event) =>
                    setProductForm((previous) => ({
                      ...previous,
                      ofer: event.target.checked,
                    }))
                  }
                />
                Está en oferta
              </label>

              <label>
                <input
                  type="checkbox"
                  checked={productForm.carousel}
                  onChange={(event) =>
                    setProductForm((previous) => ({
                      ...previous,
                      carousel: event.target.checked,
                    }))
                  }
                />
                Mostrar en carrusel
              </label>

              <label>
                <input
                  type="checkbox"
                  checked={productForm.outstanding}
                  onChange={(event) =>
                    setProductForm((previous) => ({
                      ...previous,
                      outstanding: event.target.checked,
                    }))
                  }
                />
                Producto destacado
              </label>
            </div>

            <div className="catalog-admin-form-actions">
              <button
                type="submit"
                disabled={saving || activeCategories.length === 0}
              >
                {saving
                  ? "Guardando..."
                  : editingProductId
                    ? "Guardar cambios"
                    : "Crear producto"}
              </button>

              {editingProductId && (
                <button
                  type="button"
                  className="secondary"
                  onClick={resetProductForm}
                  disabled={saving}
                >
                  Cancelar edición
                </button>
              )}
            </div>

            {activeCategories.length === 0 && (
              <p className="catalog-admin-warning">
                Necesitás crear o activar una categoría antes de registrar
                productos.
              </p>
            )}
          </form>

          <div className="catalog-admin-list-heading">
            <h2>Productos registrados</h2>
            <span>
              {filteredProducts.length} de {products.length}
            </span>
          </div>

          <div className="catalog-admin-filters">
            <input
              type="search"
              value={productSearch}
              onChange={(event) => setProductSearch(event.target.value)}
              placeholder="Buscar producto o categoría..."
            />

            <select
              value={productStatusFilter}
              onChange={(event) => setProductStatusFilter(event.target.value)}
            >
              <option value="all">Todos los estados</option>
              <option value="active">Activos</option>
              <option value="inactive">Archivados</option>
            </select>

            <select
              value={productCategoryFilter}
              onChange={(event) => setProductCategoryFilter(event.target.value)}
            >
              <option value="all">Todas las categorías</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                  {!category.isActive ? " (archivada)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="catalog-admin-table-wrapper">
            <table className="catalog-admin-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr
                    key={product._id}
                    className={!product.isActive ? "catalog-row-inactive" : ""}
                  >
                    <td>
                      <div className="catalog-product-cell">
                        {product.image ? (
                          <img src={product.image} alt="" />
                        ) : (
                          <div className="catalog-product-placeholder">
                            Sin imagen
                          </div>
                        )}

                        <div>
                          <strong>{product.name}</strong>
                          {product.description && (
                            <small>{product.description}</small>
                          )}
                        </div>
                      </div>
                    </td>

                    <td>
                      {product.category?.name || "Sin categoría"}
                      {product.category && !product.category.isActive && (
                        <small className="catalog-category-warning">
                          Categoría archivada
                        </small>
                      )}
                    </td>

                    <td>
                      {Number(product.price || 0).toLocaleString("es-AR", {
                        style: "currency",
                        currency: "ARS",
                        maximumFractionDigits: 2,
                      })}
                    </td>

                    <td>
                      <span
                        className={`catalog-status ${
                          product.isActive ? "active" : "inactive"
                        }`}
                      >
                        {product.isActive ? "Activo" : "Archivado"}
                      </span>
                    </td>

                    <td>
                      <div className="catalog-row-actions">
                        <button
                          type="button"
                          className="catalog-action-edit"
                          onClick={() => startEditProduct(product)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className={
                            product.isActive
                              ? "catalog-action-disable"
                              : "catalog-action-enable"
                          }
                          onClick={() => handleProductStatus(product)}
                        >
                          {product.isActive ? "Archivar" : "Activar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan="5" className="catalog-empty-cell">
                      No hay productos que coincidan con los filtros.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}

export default CatalogAdmin;
