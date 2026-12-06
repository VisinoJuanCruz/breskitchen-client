# FASE 2 - Agregar Stages a Ingredientes de Recetas

**Estado:** ✅ COMPLETADA  
**Fecha:** 12/09/2026  
**Cambios:** 5 archivos modificados + 1 script de migración creado

---

## 📋 Resumen de Cambios

### 1. **Backend - Modelado**

#### models/cake.js
```javascript
// ANTES:
ingredients: [
  {
    ingredient: ObjectId,
    quantity: Number
  }
]

// DESPUÉS:
ingredients: [
  {
    ingredient: ObjectId,
    quantity: Number,
    stage: {
      type: String,
      enum: ["bizcochuelo", "relleno", "cobertura", "decoracion", "otro", "default"],
      default: "default",
      index: true
    }
  }
]
```

**Impacto:** 
- ✅ Backward compatible (stage existe con default)
- ✅ Indexado para queries rápidas por stage
- ✅ Enum validation en BD

---

### 2. **Backend - Validadores**

#### middleware/validators.js
- Agregada validación de `stage` en `createCakeValidators`
- Si se proporciona `stage`, debe ser uno de los valores enum válidos
- Si no se proporciona, defaultea a "default" en el modelo

```javascript
// Validación agregada:
const validStages = ["bizcochuelo", "relleno", "cobertura", "decoracion", "otro", "default"];
ingredients.forEach((ing) => {
  if (ing.stage && !validStages.includes(ing.stage)) {
    throw new Error(`Invalid stage '${ing.stage}'...`);
  }
});
```

---

### 3. **Backend - Lógica de Costos**

#### services/cost.service.js
**Nuevas funciones agregadas:**

#### `calculateRecipeCostByStage(recipe)`
Calcula el costo total de una receta desagregado por stage.

```javascript
// Retorna:
{
  ...recipe,
  ingredients: [...con cost por cada uno],
  costByStage: {
    bizcochuelo: 100.50,
    relleno: 50.25,
    cobertura: 75.00,
    decoracion: 10.00,
    otro: 0,
    default: 0,
    total: 235.75
  },
  totalCost: 235.75
}
```

#### `getCostSummaryByStage(recipe)`
Retorna solo el resumen simplificado `{ bizcochuelo: X, relleno: Y, ..., total: Z }`

**Compatibilidad:**
- ✅ Funciones antiguas `calculateIngredientCost` y `calculateRecipeCost` mantienen su comportamiento
- ✅ Nuevas funciones pueden usarse opcionalmente

---

### 4. **Frontend - UI de Edición**

#### components/EditRecipe/EditRecipe.jsx

**Cambios:**

1. **Nuevo handler:**
   ```javascript
   const handleStageChange = (ingredientId, stage) => {
     setSelectedIngredients(prevIngredients =>
       prevIngredients.map(ing =>
         ing.ingredient === ingredientId
           ? { ...ing, stage: stage || "default" }
           : ing
       )
     );
   };
   ```

2. **Actualizado handleSubmit:**
   ```javascript
   ingredients: selectedIngredients.map((ingredient) => ({
     ingredient: ingredient.ingredient,
     quantity: ingredient.quantity,
     stage: ingredient.stage || "default",  // NUEVO
   }))
   ```

3. **UI mejorada con dropdowns de stages:**
   - Cada ingrediente seleccionado ahora tiene un dropdown selector
   - Opciones: bizcochuelo | relleno | cobertura | decoracion | otro | Por defecto
   - El stage se guarda junto con cantidad cuando se modifica la receta
   - Frontend y backend están sincronizados

---

## 🚀 Ejecución de Migración

### Paso 1: Ejecutar script de migración
```bash
cd Breskitchen-server
node scripts/add-stages-to-ingredients.js
```

**Output esperado:**
```
🔄 Conectando a MongoDB...
✅ Conectado a MongoDB
🔄 Analizando documentos...
📊 Documentos a actualizar: X
🔄 Ejecutando migración...
✅ Migración completada:
   - Documentos matched: X
   - Documentos modificados: X
🔍 Verificando resultado...
📋 Muestra de documento actualizado:
   Nombre: Torta de Chocolate
   Ingredientes: 5
   Primer ingrediente: { ingredient: ..., quantity: 500, stage: "default" }
✅ Migración finalizada exitosamente
```

### Paso 2: Verificar en MongoDB

```javascript
// En MongoDB shell o Atlas:
db.Cakes.findOne()

// Debe mostrar:
{
  _id: ObjectId,
  name: "Torta de Chocolate",
  ingredients: [
    { ingredient: ObjectId, quantity: 500, stage: "default" },
    { ingredient: ObjectId, quantity: 200, stage: "default" },
    // ... más ingredientes
  ]
}
```

---

## ✅ Validación Post-Implementación

### Test Backend
```bash
# 1. GET /api/cakes (verificar que retorna recetas con stage en ingredientes)
curl http://localhost:3000/api/cakes

# Response esperado:
{
  _id: "...",
  name: "Torta de Chocolate",
  ingredients: [
    { 
      ingredient: {...}, 
      quantity: 500,
      stage: "default",
      cost: 12.50
    }
  ],
  totalCost: 125.50
}

# 2. PUT /api/cakes/:id (crear/editar receta con stages)
curl -X PUT http://localhost:3000/api/cakes/... \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Torta Nueva",
    "ingredients": [
      {
        "ingredient": "...",
        "quantity": 200,
        "stage": "bizcochuelo"
      }
    ]
  }'

# 3. Test del nuevo cost service
# En node REPL:
const costService = require('./services/cost.service');
const recipe = { /* receta con ingredientes */ };
const costByStage = costService.calculateRecipeCostByStage(recipe);
console.log(costByStage.costByStage);
// Output: { bizcochuelo: X, relleno: Y, ..., total: Z }
```

### Test Frontend
1. Navegar a `/recipes` (Mi Emprendimiento)
2. Editar una receta existente
3. Verificar que aparecen dropdowns de "stage" al lado de cada ingrediente
4. Cambiar stage de algunos ingredientes (ej: Harina → "bizcochuelo", Azúcar → "relleno")
5. Guardar cambios
6. Verificar que se guardó correctamente
7. Recargar y verificar que los stages permanecieron

---

## 📊 Impacto en Estructura de Datos

### MongoDB - Cambios de esquema

**Antes:**
```javascript
{
  _id: ObjectId,
  name: "Torta de Chocolate",
  ingredients: [
    { ingredient: ObjectId, quantity: 500 }
  ],
  price: 50,
  // ... otros campos
}
```

**Después de migración:**
```javascript
{
  _id: ObjectId,
  name: "Torta de Chocolate",
  ingredients: [
    { ingredient: ObjectId, quantity: 500, stage: "default" }
  ],
  price: 50,
  // ... otros campos
}
```

**Importante:** 
- ✅ Totalmente backward compatible (stage tiene default)
- ✅ Los documentos sin migración funcionarán (defaultearán a "default")
- ✅ La migración es idempotente (seguro ejecutar múltiples veces)

---

## 🔄 Flujo Completo de Cambio de Precio + Stage

**Caso de uso real:**
1. Usuario edita receta "Torta de Chocolate"
2. Agrega ingrediente "Harina" con cantidad 500g y stage "bizcochuelo"
3. Agrega ingrediente "Chocolate" con cantidad 200g y stage "relleno"
4. Guarda cambios
5. Sistema calcula:
   - Costo bizcochuelo: 500g × $10/kg = $5.00
   - Costo relleno: 200g × $20/kg = $4.00
   - **Costo total: $9.00**
6. Información se persiste en BD con stage asociado

**Nueva capacidad (FASE 2):**
- Ahora puede generar reportes: "¿Cuánto cuesta la cobertura de todas las recetas?"
- Dashboard: Costo desglosado por stage
- Optimización: Identificar qué stage es más costoso

---

## 🎯 Próximas Fases (FASE 3+)

1. **Dashboard de costos por stage**
   - Gráficos circulares (pie charts) mostrando distribución de costos
   - Filtros por receta
   - Exportar a CSV

2. **Densidades de ingredientes**
   - Conversión kg ↔ l con densidades reales
   - Tabla configurable por ingrediente

3. **Análisis de rentabilidad por stage**
   - Margin por stage
   - Recomendaciones de precio

4. **Recibos de producción**
   - Imprimir ingredientes agrupados por stage
   - Verificación de completitud durante producción

---

## 📝 Notas de Implementación

- ✅ Schema migration no requiere downtime (Mongoose lo maneja)
- ✅ Frontend y backend están sincronizados
- ✅ Validadores previenen datos inválidos
- ✅ Backward compatible con datos antiguos
- ✅ Script de migración es idempotente
- ✅ Cost service expandible sin romper código existente

---

## 🆘 Troubleshooting

### Problema: Migración no corre
```bash
# Solución 1: Verificar conexión a MongoDB
# En .env: MONGO_URI debe estar correcto

# Solución 2: Ver logs detallados
node scripts/add-stages-to-ingredients.js 2>&1 | head -100

# Solución 3: Restaurar backup (si hace falta)
mongorestore --uri="mongodb+srv://..." --dir=backup_20250912
```

### Problema: Frontend no muestra dropdown de stages
```bash
# Solución: Limpiar caché del navegador
# Ctrl+Shift+R (hard refresh)
# O: F12 → Application → Clear Storage
```

### Problema: Recetas antiguas no tienen stage
```javascript
// Es normal. El modelo tiene default, así que no hay problema.
// Opcionalmente, ejecutar migración:
node scripts/add-stages-to-ingredients.js
```

