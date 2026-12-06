# 🚀 PROPUESTAS DE MEJORA DE FUNCIONALIDAD - BreskitchenSite

**Prioridad:** Organizadas por impacto en UX/negocio (Alto → Bajo)
**Esfuerzo:** Estimado en horas

---

## 🔥 ALTO IMPACTO - CORTO PLAZO (1-3 semanas)

### 1. **Sistema de Carrito Persistente** ⏱ 2-3h
**Problema Actual:** Carrito solo en localStorage → se pierde al limpiar caché/cambiar navegador
**Solución:**
- Backend: Nueva colección `Cart` en MongoDB con userId, items[], timestamps
- POST `/api/cart/:userId` - guardar carrito
- GET `/api/cart/:userId` - recuperar carrito del usuario
- DELETE `/api/cart/:userId` - limpiar carrito

**Impacto:** +15-20% conversión (menos pérdida de carritos)

---

### 2. **Carrito de Compras Funcional (Checkout)** ⏱ 3-4h
**Problema Actual:** Carrito existe pero no hay checkout/pago
**Solución:**
- Crear modelo `Order` con: userId, items[], total, estado (pending/paid/shipped), createdAt
- POST `/api/orders` - crear orden desde carrito (requiere auth)
- GET `/api/orders/:userId` - historial de órdenes del usuario
- Dashboard admin para ver órdenes (filtrar por estado)

**Funcionalidades Bonus:**
- Integración Mercado Pago / Stripe (procesamiento de pagos)
- Email confirmación después de pago
- Número de seguimiento

**Impacto:** Base para monetización

---

### 3. **Sistema de Ofertas Dinámicas** ⏱ 2-3h
**Problema Actual:** `ofer` es solo booleano (binario)
**Solución:**
- Actualizar `Cake` schema: `offer: { discountPercent: Number, validUntil: Date, code: String }`
- GET `/api/deals` - ofertas activas con descuento real
- Admin: poder crear/editar/terminar ofertas por tiempo
- Frontend: mostrar badge "50% OFF - Válido hasta X fecha"

**Impacto:** Estrategia de marketing más flexible

---

### 4. **Sistema de Reseñas y Ratings** ⏱ 3-4h
**Problema Actual:** No hay feedback de clientes
**Solución:**
- Modelo `Review`: { userId, cakeId, rating (1-5), comment, createdAt }
- POST `/api/reviews` - crear reseña (solo si compró la torta)
- GET `/api/cakes/:id/reviews` - listar reseñas de un cake
- Mostrar promedio de rating en tarjeta de producto

**Impacto:** Social proof → conversión +30-40%

---

### 5. **Búsqueda y Filtros Avanzados** ⏱ 2-3h
**Problema Actual:** Solo lista simple, sin búsqueda
**Solución:**
- GET `/api/cakes/search?q=chocolate&category=postres&minPrice=100&maxPrice=500&minRating=4`
- Backend: implementar regex search en `name`+`description`, filtros por category/price/rating
- Frontend: campo búsqueda + filtros sidebar interactivos

**Impacto:** UX +50% (usuarios encuentran lo que buscan)

---

## 🎯 MEDIO IMPACTO - MEDIANO PLAZO (2-4 semanas)

### 6. **Panel de Admin Completo** ⏱ 6-8h
**Problema Actual:** No hay interfaz visual para admin (solo rutas API)
**Solución:**
- Dashboard con: resumen de ventas, stock de ingredientes, órdenes recientes
- Páginas:
  - Gestión de pasteles: CRUD con preview en vivo
  - Gestión de ingredientes: alertas de bajo stock
  - Historial de órdenes: filtrar por estado/fecha
  - Analytics: gráficos de pasteles más vendidos, revenue por mes
  - Gestión de cupones/ofertas

**Impacto:** Eficiencia operacional +40%

---

### 7. **Wishlist / Favoritos** ⏱ 1.5-2h
**Problema Actual:** Usuarios no pueden guardar pasteles para después
**Solución:**
- Modelo `Wishlist`: { userId, cakeId[], timestamps }
- POST `/api/wishlist/:cakeId` - agregar a favorito
- DELETE `/api/wishlist/:cakeId` - remover
- GET `/api/wishlist` - listar favoritos (auth required)
- Frontend: corazón en cada tarjeta de producto

**Impacto:** Engagement +20%

---

### 8. **Sistema de Categorías Jerárquico** ⏱ 2-3h
**Problema Actual:** `category` es solo string (limitado a una búsqueda)
**Solución:**
- Modelo `Category`: { name, description, icon, parent (null o categoryId) }
- Allowed values: Cumpleaños → Infantiles/Adultos; Especiales → Sin TACC/Veganas
- PUT `/api/cakes/:id` - asignar múltiples categorías
- Frontend: navegación en árbol (expandible)

**Impacto:** Descubrimiento de productos +25%

---

### 9. **Notificaciones por Email** ⏱ 3-4h
**Problema Actual:** No hay comunicación con clientes
**Solución:**
- Instalar `nodemailer` + configurar SMTP (Gmail, SendGrid)
- Triggers:
  - Bienvenida después de registro
  - Confirmación de orden
  - Estado de envío: pending → shipped → delivered
  - Oferta nuevo pastel similar a favoritos
- Templates HTML con branding

**Impacto:** Retención +15-20%

---

### 10. **Sistema de Stock en Tiempo Real** ⏱ 2-3h
**Problema Actual:** `Ingredient` tracking es manual
**Solución:**
- Agregar a `Ingredient`: { stock: Number, minStock: Number, lastRestockDate }
- Agregar a `Cake`: { maxDailyStock: Number, availableTodayCount: Number }
- POST `/api/orders` → restar stock automáticamente
- Alert si minStock < actual
- GET `/api/inventory` - dashboard de stock (admin)

**Impacto:** Evita sobreventa, mejora logística

---

## 💡 BAJO IMPACTO / FUTURE ROADMAP (1-2 meses)

### 11. **Personalización de Pasteles** ⏱ 4-6h
- Permitir al usuario customizar:
  - Relleno (5 opciones)
  - Decoración (inscripción, emoji, colores)
  - Tamaño (6, 8, 10, 12 porciones)
- Precio variable según customización
- Modelo `CustomCake`: base de cake + customizations[] + precioFinal

**Impacto:** Ticket promedio +30-50%

---

### 12. **Integración con Redes Sociales** ⏱ 3-4h
- OAuth login (Google, Facebook)
- Compartir pasteles a Meta/Instagram con enlace referral
- Tracking de referrals para descuentos

**Impacto:** Adquisición viral, +10-15% nuevos usuarios

---

### 13. **Sistema de Puntos/Lealtad** ⏱ 3-5h
- Usuario suma puntos por cada compra (1 punto = $1)
- Canjeables por descuentos (50 pts = $5 desc)
- Modelo `LoyaltyPoints`: { userId, points, transactions[] }

**Impacto:** Repeat purchase +25%

---

### 14. **Chat en Vivo / Soporte** ⏱ 5-6h
- Integración Socket.io para chat real-time o Crisp.io (SaaS)
- Pre-chat form para recolectar datos
- Bot básico para FAQs (horarios, shipping, cambios)

**Impacto:** Conversión +5-10%, customer satisfaction

---

### 15. **App Móvil** ⏱ 8-12 semanas
- React Native o Flutter
- PWA como alternativa rápida (2-3 semanas)
- Push notifications para ofertas

**Impacto:** Accesibilidad +40%

---

## 📊 QUICK PRIORITIZATION MATRIX

| # | Función | Esfuerzo | Impacto | Prioridad |
|---|---|---|---|---|
| 2 | Checkout/Orders | 3-4h | ⭐⭐⭐⭐⭐ | 🔴 NOW |
| 1 | Carrito Persistente | 2-3h | ⭐⭐⭐⭐ | 🔴 NOW |
| 5 | Búsqueda | 2-3h | ⭐⭐⭐⭐ | 🟠 SOON |
| 4 | Reseñas | 3-4h | ⭐⭐⭐⭐ | 🟠 SOON |
| 3 | Ofertas Dinámicas | 2-3h | ⭐⭐⭐ | 🟠 SOON |
| 6 | Panel Admin | 6-8h | ⭐⭐⭐⭐⭐ | 🟡 NEXT |
| 10 | Stock Tracking | 2-3h | ⭐⭐⭐ | 🟡 NEXT |
| 7 | Wishlist | 1.5-2h | ⭐⭐⭐ | 🟡 LATER |
| 9 | Emails | 3-4h | ⭐⭐⭐ | 🟡 LATER |
| 8 | Categorías | 2-3h | ⭐⭐ | 🟡 LATER |
| 11-15 | Otros | 4-12h | ⭐⭐ | 🟢 FUTURE |

---

## 🎬 NEXT IMMEDIATE ACTIONS

**Semana 1:**
1. ✅ Implementar Checkout + Model Orders (Task #2)
2. ✅ Backend: carrito persistente en DB (Task #1)

**Semana 2:**
3. ✅ Búsqueda + Filtros frontend (Task #5)
4. ✅ Sistema de reseñas básico (Task #4)

**Semana 3:**
5. ✅ Panel admin MVP (solo órdenes + stock) (Task #6)

Este roadmap alinea negocio (ingresos) con UX (engagement).
