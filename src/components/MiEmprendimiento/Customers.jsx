import { useCallback, useEffect, useMemo, useState } from "react";
import * as CustomerApi from "../../api/customer.api";
import * as ProductApi from "../../api/product.api";
import "./customers.css";

const WEEK_DAYS = [
  { value: 1, label: "Lunes" },
  { value: 2, label: "Martes" },
  { value: 3, label: "Miércoles" },
  { value: 4, label: "Jueves" },
  { value: 5, label: "Viernes" },
  { value: 6, label: "Sábado" },
  { value: 0, label: "Domingo" },
];

const EMPTY_FORM = {
  name: "",
  type: "FINAL",
  address: "",
  whatsapp: "",
  description: "",
  businessType: "",
  pricing: { tier: "RETAIL", adjustmentPercent: 0 },
  commercialDefaults: {
    saleMode: "DIRECT",
    paymentTerm: "IMMEDIATE",
    deteriorationPolicy: "REPLACEMENT",
  },
  preferredDeliveryDays: [],
  trackHistory: true,
};

const money = (value) =>
  new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2 }).format(Number(value || 0));

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [prices, setPrices] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [priceProduct, setPriceProduct] = useState("");
  const [priceValue, setPriceValue] = useState("");
  const [priceNote, setPriceNote] = useState("");
  const [search, setSearch] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [customerData, productData] = await Promise.all([
        CustomerApi.getAll(showInactive ? "active=false" : "active=true"),
        ProductApi.getAdminAll(),
      ]);
      setCustomers(customerData);
      setProducts(productData.filter((product) => product.isActive));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [showInactive]);

  useEffect(() => { loadCustomers(); }, [loadCustomers]);

  const visibleCustomers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return customers;
    return customers.filter((customer) =>
      [customer.name, customer.whatsapp, customer.address].some((value) =>
        String(value || "").toLowerCase().includes(term),
      ),
    );
  }, [customers, search]);

  const loadPrices = async (customer) => {
    setSelected(customer);
    setEditing(false);
    setError("");
    try {
      setPrices(await CustomerApi.getPrices(customer._id));
    } catch (err) {
      setError(err.message);
      setPrices([]);
    }
  };

  const startCreate = () => {
    setSelected(null);
    setForm(EMPTY_FORM);
    setPrices([]);
    setEditing(true);
    setNotice("");
  };

  const startEdit = (customer) => {
    setSelected(customer);
    setForm({
      ...EMPTY_FORM,
      ...customer,
      pricing: { ...EMPTY_FORM.pricing, ...(customer.pricing || {}) },
      commercialDefaults: { ...EMPTY_FORM.commercialDefaults, ...(customer.commercialDefaults || {}) },
      preferredDeliveryDays: customer.preferredDeliveryDays || [],
    });
    setEditing(true);
    setNotice("");
  };

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const saveCustomer = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const saved = selected?._id
        ? await CustomerApi.update(selected._id, form)
        : await CustomerApi.create(form);
      await loadCustomers();
      setSelected(saved);
      setForm({
        ...EMPTY_FORM,
        ...saved,
        pricing: { ...EMPTY_FORM.pricing, ...(saved.pricing || {}) },
        commercialDefaults: { ...EMPTY_FORM.commercialDefaults, ...(saved.commercialDefaults || {}) },
      });
      setEditing(false);
      setNotice(selected ? "Cliente actualizado." : "Cliente creado.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (customer) => {
    const action = customer.isActive ? "archivar" : "reactivar";
    if (!window.confirm(`¿Querés ${action} a ${customer.name}?`)) return;
    try {
      await CustomerApi.update(customer._id, { isActive: !customer.isActive });
      if (selected?._id === customer._id) setSelected({ ...customer, isActive: !customer.isActive });
      await loadCustomers();
      setNotice(customer.isActive ? "Cliente archivado. Su historial se conserva." : "Cliente reactivado.");
    } catch (err) {
      setError(err.message);
    }
  };

  const saveCustomerPrice = async (event) => {
    event.preventDefault();
    if (!selected?._id || !priceProduct) return;
    setSaving(true);
    setError("");
    try {
      await CustomerApi.savePrice(selected._id, priceProduct, { price: Number(priceValue), note: priceNote });
      setPrices(await CustomerApi.getPrices(selected._id));
      setPriceProduct("");
      setPriceValue("");
      setPriceNote("");
      setNotice("Precio especial guardado.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeCustomerPrice = async (productId) => {
    if (!window.confirm("¿Quitar el precio especial? Se volverá a aplicar la regla general del cliente.")) return;
    try {
      await CustomerApi.removePrice(selected._id, productId);
      setPrices(await CustomerApi.getPrices(selected._id));
    } catch (err) {
      setError(err.message);
    }
  };

  const availableProducts = products;

  return (
    <main className="customers-page">
      <div className="customers-heading">
        <div>
          <p className="customers-eyebrow">MI EMPRENDIMIENTO</p>
          <h1>Clientes</h1>
          <p>Administrá clientes, condiciones comerciales y precios particulares.</p>
        </div>
        <button className="customers-primary" onClick={startCreate}>Nuevo cliente</button>
      </div>

      {error && <div className="customers-alert error">{error}</div>}
      {notice && <div className="customers-alert success">{notice}</div>}

      <section className="customers-layout">
        <aside className="customers-panel customers-list-panel">
          <div className="customers-list-toolbar">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar cliente..." />
            <label className="customers-check">
              <input type="checkbox" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} />
              Archivados
            </label>
          </div>
          {loading ? <p>Cargando clientes...</p> : visibleCustomers.length === 0 ? <p className="customers-muted">No hay clientes para mostrar.</p> : (
            <div className="customers-list">
              {visibleCustomers.map((customer) => (
                <article key={customer._id} className={`customer-list-item ${selected?._id === customer._id ? "selected" : ""}`}>
                  <button className="customer-select" onClick={() => loadPrices(customer)}>
                    <strong>{customer.name}</strong>
                    <span>{customer.type === "RESELLER" ? "Reventa" : "Consumidor final"} · {customer.whatsapp || "Sin WhatsApp"}</span>
                    {!customer.isActive && <small>Archivado</small>}
                  </button>
                  <button className="customer-edit" onClick={() => startEdit(customer)} aria-label={`Editar ${customer.name}`}>Editar</button>
                </article>
              ))}
            </div>
          )}
        </aside>

        <section className="customers-panel customers-detail-panel">
          {editing ? (
            <form onSubmit={saveCustomer} className="customer-form">
              <div className="customer-section-heading">
                <h2>{selected?._id ? "Editar cliente" : "Nuevo cliente"}</h2>
                <button type="button" className="customers-text-button" onClick={() => setEditing(false)}>Cancelar</button>
              </div>
              <div className="customer-form-grid">
                <label>Nombre *
                  <input required maxLength="160" value={form.name} onChange={(e) => updateField("name", e.target.value)} />
                </label>
                <label>Tipo de cliente
                  <select value={form.type} onChange={(e) => updateField("type", e.target.value)}>
                    <option value="FINAL">Consumidor final</option>
                    <option value="RESELLER">Reventa</option>
                  </select>
                </label>
                <label>WhatsApp
                  <input value={form.whatsapp} onChange={(e) => updateField("whatsapp", e.target.value)} />
                </label>
                <label>Dirección
                  <input value={form.address} onChange={(e) => updateField("address", e.target.value)} />
                </label>
                <label>Tipo de comercio
                  <input placeholder="Almacén, kiosco, supermercado..." value={form.businessType} onChange={(e) => updateField("businessType", e.target.value)} />
                </label>
                <label>Lista de precios
                  <select value={form.pricing.tier} onChange={(e) => setForm((current) => ({ ...current, pricing: { ...current.pricing, tier: e.target.value } }))}>
                    <option value="RETAIL">Minorista</option>
                    <option value="WHOLESALE">Mayorista</option>
                  </select>
                </label>
                <label>Ajuste sobre lista (%)
                  <input type="number" min="-100" max="500" step="0.01" value={form.pricing.adjustmentPercent} onChange={(e) => setForm((current) => ({ ...current, pricing: { ...current.pricing, adjustmentPercent: e.target.value } }))} />
                </label>
                <label>Modalidad habitual
                  <select value={form.commercialDefaults.saleMode} onChange={(e) => setForm((current) => ({ ...current, commercialDefaults: { ...current.commercialDefaults, saleMode: e.target.value } }))}>
                    <option value="DIRECT">Venta directa</option>
                    <option value="CONSIGNMENT">Consignación</option>
                  </select>
                </label>
                <label>Condición de pago
                  <select value={form.commercialDefaults.paymentTerm} onChange={(e) => setForm((current) => ({ ...current, commercialDefaults: { ...current.commercialDefaults, paymentTerm: e.target.value } }))}>
                    <option value="IMMEDIATE">Inmediato</option>
                    <option value="DEFERRED">Diferido / cuenta corriente</option>
                  </select>
                </label>
                <label>Mercadería deteriorada
                  <select value={form.commercialDefaults.deteriorationPolicy} onChange={(e) => setForm((current) => ({ ...current, commercialDefaults: { ...current.commercialDefaults, deteriorationPolicy: e.target.value } }))}>
                    <option value="REPLACEMENT">Reposición</option>
                    <option value="CREDIT">Crédito a cuenta</option>
                    <option value="CUSTOM">A convenir</option>
                  </select>
                </label>
              </div>
              <fieldset className="customer-days">
                <legend>Días habituales de reparto</legend>
                <div>
                  {WEEK_DAYS.map((day) => (
                    <label key={day.value}>
                      <input
                        type="checkbox"
                        checked={form.preferredDeliveryDays.includes(day.value)}
                        onChange={(e) => setForm((current) => ({
                          ...current,
                          preferredDeliveryDays: e.target.checked
                            ? [...current.preferredDeliveryDays, day.value]
                            : current.preferredDeliveryDays.filter((value) => value !== day.value),
                        }))}
                      />
                      {day.label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="customer-description">Observaciones
                <textarea rows="3" value={form.description} onChange={(e) => updateField("description", e.target.value)} />
              </label>
              <label className="customers-check">
                <input type="checkbox" checked={form.trackHistory} onChange={(e) => updateField("trackHistory", e.target.checked)} />
                Registrar historial comercial
              </label>
              <div className="customer-form-actions">
                <button className="customers-primary" disabled={saving}>{saving ? "Guardando..." : "Guardar cliente"}</button>
                {selected?._id && (
                  <button type="button" className="customers-danger" onClick={() => toggleActive(selected)}>
                    {selected.isActive ? "Archivar cliente" : "Reactivar cliente"}
                  </button>
                )}
              </div>
            </form>
          ) : selected ? (
            <>
              <div className="customer-section-heading">
                <div>
                  <h2>{selected.name}</h2>
                  <p>{selected.type === "RESELLER" ? "Cliente de reventa" : "Consumidor final"} · {selected.isActive ? "Activo" : "Archivado"}</p>
                </div>
                <button className="customers-secondary" onClick={() => startEdit(selected)}>Editar datos</button>
              </div>
              <div className="customer-summary-grid">
                <div><small>WhatsApp</small><strong>{selected.whatsapp || "—"}</strong></div>
                <div><small>Dirección</small><strong>{selected.address || "—"}</strong></div>
                <div><small>Lista base</small><strong>{selected.pricing?.tier === "WHOLESALE" ? "Mayorista" : "Minorista"}</strong></div>
                <div><small>Ajuste general</small><strong>{Number(selected.pricing?.adjustmentPercent || 0)}%</strong></div>
                <div><small>Venta habitual</small><strong>{selected.commercialDefaults?.saleMode === "CONSIGNMENT" ? "Consignación" : "Directa"}</strong></div>
                <div><small>Pago</small><strong>{selected.commercialDefaults?.paymentTerm === "DEFERRED" ? "Diferido" : "Inmediato"}</strong></div>
              </div>
              <div className="customer-section-heading customer-prices-heading">
                <div><h3>Precios especiales</h3><p>Un precio especial por producto tiene prioridad sobre la lista y el ajuste general.</p></div>
              </div>
              <form className="customer-price-form" onSubmit={saveCustomerPrice}>
                <select required value={priceProduct} onChange={(e) => setPriceProduct(e.target.value)}>
                  <option value="">Seleccionar producto...</option>
                  {availableProducts.map((product) => <option key={product._id} value={product._id}>{product.name}</option>)}
                </select>
                <input required type="number" min="0" step="0.01" placeholder="Precio especial" value={priceValue} onChange={(e) => setPriceValue(e.target.value)} />
                <input placeholder="Nota (opcional)" value={priceNote} onChange={(e) => setPriceNote(e.target.value)} />
                <button className="customers-primary" disabled={saving || !selected.isActive}>Guardar precio</button>
              </form>
              {prices.length ? (
                <div className="customer-prices-table-wrap">
                  <table className="customer-prices-table">
                    <thead><tr><th>Producto</th><th>Precio especial</th><th>Estado producto</th><th></th></tr></thead>
                    <tbody>{prices.map((item) => (
                      <tr key={item._id}>
                        <td>{item.product?.name || "Producto no disponible"}{item.note && <small>{item.note}</small>}</td>
                        <td>{money(item.price)}</td>
                        <td>{item.product?.isActive ? "Activo" : "Archivado"}</td>
                        <td><button className="customers-text-button danger-text" onClick={() => removeCustomerPrice(item.product?._id)}>Quitar</button></td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              ) : <p className="customers-muted">Todavía no hay precios especiales para este cliente.</p>}
              <div className="customer-footnote">Los precios se configuran aquí; todavía no generan ventas, entregas ni movimientos de cuenta corriente.</div>
            </>
          ) : (
            <div className="customers-empty">
              <h2>Gestión comercial</h2>
              <p>Seleccioná un cliente para consultar sus condiciones y precios, o creá uno nuevo.</p>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
