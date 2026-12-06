# ANÁLISIS PROFUNDO: Flujo de Datos de Ingredientes Frontend-Backend

## 📋 RESUMEN EJECUTIVO

Se han identificado **4 problemas críticos** en la integración frontend-backend que pueden causar que los ingredientes no se guarden correctamente:

1. ❌ **Mismatch crítico en `createOne()`**: Backend busca `ingredient.ingredientId` pero frontend envía `ingredient.ingredient`
2. ❌ **Stage no se guarda**: El campo `stage` no se persiste en la BD
3. ❌ **Carousel y outstanding no se procesan**: Frontend envía estos campos pero backend los ignora  
4. ⚠️ **Inconsistencia en validadores**: El validador usa estructura correcta pero el controlador no

---

## 1. FLUJO DE DATOS DESDE FRONTEND

### 1.1 form-recipes.jsx (crear receta)

**Líneas 165-180: Estructura armada en `handleSubmit`**

```javascript
// Estructura por stage en estado
ingredientsByStage = {
  bizcochuelo: [
    { ingredient: "64f5d...", quantity: 250 },
    { ingredient: "64f5e...", quantity: 300 }
  ],
  relleno: [
    { ingredient: "64f5f...", quantity: 500 }
  ],
  // ... otros stages
}

// Conversión a array flat
const allIngredients = [];
Object.entries(ingredientsByStage).forEach(([stage, ingredients]) => {
  ingredients.forEach(ing => {
    allIngredients.push({
      ingredient: ing.ingredient,      // ✓ CAMPO: ingredient (ObjectId como string)
      quantity: ing.quantity,          // ✓ CAMPO: quantity (number)
      stage: stage                     // ✓ CAMPO: stage (string)
    });
  });
});

// Objeto final enviado
const cakeDataWithIngredients = {
  name: "...",
  description: "...",
  price: 250,
  ofer: false,
  image: "...",
  category: "...",
  carousel: false,                     // ⚠️ También envía carousel
  outstanding: false,                  // ⚠️ También envía outstanding
  yieldQuantity: 1,
  yieldUnit: "unidad",
  yieldName: "",
  ingredients: [                       // ← ARRAY de objetos con structure
    {
      ingredient: "64f5d8ab...",       // ObjectId como string
      quantity: 250,                   // number
      stage: "bizcochuelo"             // string
    },
    {
      ingredient: "64f5e8cd...",
      quantity: 300,
      stage: "bizcochuelo"
    },
    {
      ingredient: "64f5f9ef...",
      quantity: 500,
      stage: "relleno"
    }
  ]
};
```

**Envío via API:**
```javascript
await recipeApi.create(cakeDataWithIngredients);  // POST → /api/cakes
```

---

### 1.2 EditRecipe.jsx (editar receta)

**Líneas 169-193: Estructura idéntica**

```javascript
// Estructura similar a form-recipes.jsx
const allIngredients = [];
Object.entries(ingredientsByStage).forEach(([stage, ingredients]) => {
  ingredients.forEach(ing => {
    allIngredients.push({
      ingredient: ing.ingredient,
      quantity: ing.quantity,
      stage: stage
    });
  });
});

const cakeDataWithIngredients = {
  ...cakeData,
  ingredients: allIngredients,
  // También intenta convertir a int
  discountRate: parseInt(cakeDataWithIngredients.discountRate)
};

await recipeApi.update(id, cakeDataWithIngredients);  // PUT → /api/cakes/:id
```

---

## 2. VALIDACIÓN EN MIDDLEWARE

### 2.1 validators.js - createCakeValidators (Líneas 93-128)

```javascript
body('ingredients')
  .isArray({ min: 1 })
  .withMessage('At least one ingredient is required')
  .custom((ingredients) => {
    const validStages = ["bizcochuelo", "relleno", "cobertura", "decoracion", "otro", "default"];
    ingredients.forEach((ing) => {
      // ✓ Espera: ing.ingredient (no ing.ingredientId)
      if (!ing.ingredient || typeof ing.quantity !== 'number' || ing.quantity <= 0) {
        throw new Error('Each ingredient must have a valid ID and positive quantity');
      }
      // ✓ Valida stage si existe
      if (ing.stage && !validStages.includes(ing.stage)) {
        throw new Error(`Invalid stage '${ing.stage}'. Must be one of: ${validStages.join(', ')}`);
      }
    });
    return true;
  }),
```

**ESTRUCTURA ESPERADA POR VALIDADOR:**
```javascript
{
  ingredient: ObjectId,      // ✓ Validado con !ing.ingredient
  quantity: number > 0,      // ✓ Validado con typeof check
  stage: string (validStages) // ✓ Validado si presente
}
```

**VALIDADORES PARA OTROS CAMPOS:**
```javascript
body('name').isLength({ min: 2, max: 100 })
body('description').isLength({ min: 10, max: 500 })
body('price').isFloat({ min: 0.01 })
body('ofer').isBoolean()
body('carousel').isBoolean()           // ✓ Validador existe
body('outstanding').isBoolean()        // ✓ Validador existe
body('category').isLength({ min: 2, max: 50 })
body('image').isURL()
```

✅ **Los validadores están correctos y completos**

---

## 3. PROCESAMIENTO EN CONTROLADOR

### 3.1 cake.controller.js - createOne() (Líneas 104-132)

```javascript
const createOne = async (req, res) => {
  const cake = req.body;  // Recibe el objeto completo
  console.log(cake);

  // ❌ PROBLEMA #1: Busca ingredientId pero frontend envía ingredient
  const ingredientsIds = cake.ingredients.map((ingredient) => {
    if (/^[0-9a-fA-F]{24}$/.test(ingredient.ingredientId)) {  // ❌ BUSCA: ingredientId
      return new mongoose.Types.ObjectId(ingredient.ingredientId);
    } else {
      return null;
    }
  });

  const validIngredientsIds = ingredientsIds.filter((id) => id !== null);

  Cake.create({
    name: cake.name,
    description: cake.description,
    price: cake.price,
    ofer: cake.ofer,
    image: cake.image,
    category: cake.category,
    ingredients: cake.ingredients.map((ingredientData) => ({
      ingredient: ingredientData.ingredient,     // ✓ Usa ingredient (correcto)
      quantity: ingredientData.quantity          // ❌ OMITE stage: ingredientData.stage
    })),
    // ❌ PROBLEMA #2: No guarda carousel ni outstanding
    // ❌ PROBLEMA #3: No guarda yieldQuantity, yieldUnit, yieldName
  }).then((createdCake) => {
    // ...
  }).catch((error) => {
    // ...
  });
}
```

**FLUJO REAL vs ESPERADO:**

| Paso | Lo que sucede | Problema |
|------|---|---|
| 1. Recibe `req.body.ingredients` | Array con `{ ingredient, quantity, stage }` | ✓ Correcto |
| 2. Busca `ingredient.ingredientId` | No existe en el objeto | ❌ **Problema #1** |
| 3. Crea `validIngredientsIds` | Array vacío o con nulls | ❌ No se usa |
| 4. Guarda `Cake.create()` | Usa `ingredientData.ingredient` | ✓ Correcto |
| 5. No guarda `stage` | Omite el campo completamente | ❌ **Problema #2** |
| 6. No guarda `carousel` | Campo enviado desde frontend se descarta | ❌ **Problema #3a** |
| 7. No guarda `outstanding` | Campo enviado desde frontend se descarta | ❌ **Problema #3b** |
| 8. No guarda `yieldQuantity` etc | Campos del modelo no se crean | ❌ **Problema #3c** |

---

### 3.2 cake.controller.js - updateOne() (Líneas 37-57)

```javascript
const updateOne = async (req, res) => {
  const cakeId = req.params.id;
  const updatedCakeData = req.body;
  console.log(updatedCakeData);

  try {
    const updatedCake = await Cake.findByIdAndUpdate(
      cakeId,
      updatedCakeData,        // Pasa TODO lo recibido (mejor que create)
      { new: true }           // Retorna documento actualizado
    );

    if (!updatedCake) {
      return res.status(404).json({ error: 'Receta no encontrada' });
    }

    res.json(updatedCake);
  } catch (error) {
    console.error('Error al actualizar la receta', error);
    res.status(500).json({ error: 'Error al actualizar la receta' });
  }
}
```

✓ **updateOne() está mejor - pasa todo el `req.body` a `findByIdAndUpdate()`**

---

## 4. MODELO DE DATOS

### 4.1 models/cake.js - Schema (Líneas 1-60)

```javascript
const cakeSchema = new Schema({
  // ✓ Campos básicos
  name: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  discountRate: { type: Number, default: 0 },
  ofer: { type: Boolean, required: true },
  image: { type: String, required: true },

  // ✓ Ingredientes con stage
  ingredients: [
    {
      ingredient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Ingredient",      // Referencia a modelo Ingredient
      },
      quantity: {
        type: Number,
        required: true,
      },
      stage: {
        type: String,
        enum: ["bizcochuelo", "relleno", "cobertura", "decoracion", "otro", "default"],
        default: "default",
        index: true,            // Indexado para búsquedas
      },
    },
  ],

  // ✓ Rendimiento (FASE 2)
  yieldQuantity: {
    type: Number,
    default: 1,
  },
  yieldUnit: {
    type: String,
    enum: ["unidad", "porción", "kg", "g", "docena"],
    default: "unidad",
  },
  yieldName: {
    type: String,
    default: "",
  },

  // ❌ carousel Y outstanding NO EXISTEN en el schema
  // Pero frontend los envía y el validador los valida
  
}, { timestamps: true });
```

**ESTRUCTURA DEL SCHEMA:**

```
Cake {
  name: string
  description: string
  category: string
  price: number
  discountRate: number (default: 0)
  ofer: boolean
  image: string
  ingredients: [{                 // ✓ Array de objetos
    ingredient: ObjectId ref,
    quantity: number,
    stage: enum (default: "default")
  }]
  yieldQuantity: number
  yieldUnit: enum
  yieldName: string
  timestamps: { createdAt, updatedAt }
}
```

---

## 5. RUTAS

### 5.1 routes/cake.js (Líneas 1-35)

```javascript
router.post("/", 
  authMiddleware,                    // ✓ Requiere autenticación
  createCakeValidators,              // ✓ Aplica validadores
  handleValidationErrors,            // ✓ Maneja errores
  createOne                          // ❌ Controlador con problemas
);

router.put("/:id", 
  authMiddleware,                    // ✓ Requiere autenticación
  updateCakeValidators,              // ✓ Validadores (opcionales para PUT)
  handleValidationErrors,            // ✓ Maneja errores
  updateOne                          // ✓ Controlador mejor
);

router.put("/updatePrice/:id", 
  authMiddleware,
  updateCakePriceValidators,
  handleValidationErrors,
  updateOnePrice
);

router.get("/:id", 
  getCakeByIdValidators,
  handleValidationErrors,
  getOne
);

router.delete("/:id", 
  authMiddleware,
  deleteCakeValidators,
  handleValidationErrors,
  deleteOne
);
```

---

## 6. MATRIZ DE PROBLEMAS vs IMPACTO

### 🔴 CRÍTICO - Problemas que rompen la funcionalidad

#### Problema #1: Mismatch en nombre de campo - `ingredientId` vs `ingredient`

**Ubicación:** `cake.controller.js:106`

```javascript
// ENVIADO POR FRONTEND:
{ ingredient: "64f5d8ab...", quantity: 250, stage: "bizcochuelo" }

// BUSCADO POR BACKEND:
if (/^[0-9a-fA-F]{24}$/.test(ingredient.ingredientId)) {  // ❌ ingredientId no existe
```

**Consecuencia:**
- `ingredientId` siempre es `undefined`
- Regex falla: `undefined` no cumple patrón
- `validIngredientsIds` queda vacío
- Variable nunca se usa, pero genera confusión
- **Sin embargo, la guardada usa `ingredientData.ingredient` que SÍ existe** ⚠️

**Gravedad:** 🟡 MEDIA - El código tiene un bug pero "funciona por accidente"

---

#### Problema #2: Stage no se persiste en BD

**Ubicación:** `cake.controller.js:119-122`

```javascript
ingredients: cake.ingredients.map((ingredientData) => ({
  ingredient: ingredientData.ingredient,
  quantity: ingredientData.quantity
  // ❌ FALTA: stage: ingredientData.stage
})),
```

**Consecuencia:**
- Todos los ingredientes se guardan con `stage: "default"` (default del schema)
- Se pierde la información de en qué etapa va cada ingrediente
- Frontend muestra ingredientes por etapa pero se guardan sin esta info
- Al editar, se obtienen del servidor sin stage y se vuelven a agrupar incorrectamente

**Gravedad:** 🔴 CRÍTICO - Pérdida de datos

---

#### Problema #3a: Campos `carousel` y `outstanding` no existe en schema

**Ubicación:** `models/cake.js` - schema y `cake.controller.js:109-116`

```javascript
// Frontend envía:
carousel: false,
outstanding: false,

// Backend schema NO tiene estos campos:
// ❌ No existe 'carousel' en schema
// ❌ No existe 'outstanding' en schema

// createOne() los omite del Cake.create()
// updateOne() podría guardarlos pero schema no los válida
```

**Consecuencia:**
- Campos se pierden en POST (createOne)
- En PUT podrían guardarse pero sin validación de schema
- Inconsistencia: ¿Cómo se consultan después?

**Gravedad:** 🔴 CRÍTICO - Pérdida de datos

---

#### Problema #3b: Campos `yieldQuantity`, `yieldUnit`, `yieldName` no se guardan

**Ubicación:** `cake.controller.js:114-121`

```javascript
Cake.create({
  name: cake.name,
  description: cake.description,
  price: cake.price,
  ofer: cake.ofer,
  image: cake.image,
  category: cake.category,
  ingredients: [...],
  // ❌ FALTAN:
  // yieldQuantity: cake.yieldQuantity,
  // yieldUnit: cake.yieldUnit,
  // yieldName: cake.yieldName,
});
```

**Consecuencia:**
- Los campos de producción se pierden
- Se usan los defaults del schema (yieldQuantity: 1, etc.)
- Frontend envía valores específicos pero no se guardan

**Gravedad:** 🔴 CRÍTICO - Pérdida de datos

---

### 🟡 ALTO - Problemas en validación

#### Problema #4: Validadores para `updateCake` muy simples

**Ubicación:** `validators.js:140-165`

```javascript
const updateCakeValidators = [
  param('id').isMongoId(),
  body('name').optional()...,
  body('description').optional()...,
  body('price').optional()...,
  body('category').optional()...,
  // ❌ FALTAN validadores para:
  // - ingredients (puede venir en PUT y no se valida)
  // - ofer, carousel, outstanding
  // - imagen
  // - yield fields
];
```

**Consecuencia:**
- En PUT, si se envían ingredientes no se validan
- Se acepta cualquier estructura

**Gravedad:** 🟡 ALTA - No impide guardar pero no valida

---

### 🟢 AVISO - Código confuso

#### Aviso #1: Variable no utilizada

**Ubicación:** `cake.controller.js:104-110`

```javascript
const ingredientsIds = cake.ingredients.map((ingredient) => {
  if (/^[0-9a-fA-F]{24}$/.test(ingredient.ingredientId)) {  // ❌ ingredientId no existe
    return new mongoose.Types.ObjectId(ingredient.ingredientId);
  } else {
    return null;
  }
});

const validIngredientsIds = ingredientsIds.filter((id) => id !== null);
// ❌ validIngredientsIds NUNCA se usa
```

**Consecuencia:**
- Código muerto, confunde a desarrolladores
- Intención original probablemente era validar IDs pero no se completa

**Gravedad:** 🟢 BAJA - No afecta funcionalidad pero confunde

---

## 7. RESUMEN TABULAR: FLUJO DE CADA CAMPO

### Ingredientes

| Campo | Frontend envía | Validador espera | Backend recibe | Backend guarda | Resultado |
|-------|---|---|---|---|---|
| `ingredient.ingredient` | ObjectId (string) | ✓ Sí | ✓ Sí | ✓ Sí | ✅ OK |
| `ingredient.quantity` | number | ✓ Sí (> 0) | ✓ Sí | ✓ Sí | ✅ OK |
| `ingredient.stage` | enum string | ✓ Sí | ✓ Sí | ❌ NO | ❌ **SE PIERDE** |

### Datos principales

| Campo | Frontend envía | Schema espera | Backend (create) guarda | Backend (update) guarda | Resultado |
|-------|---|---|---|---|---|
| `name` | string | required | ✓ Sí | ✓ Sí | ✅ OK |
| `description` | string | required | ✓ Sí | ✓ Sí | ✅ OK |
| `price` | number | required | ✓ Sí | ✓ Sí | ✅ OK |
| `category` | string | required | ✓ Sí | ✓ Sí | ✅ OK |
| `image` | string | required | ✓ Sí | ✓ Sí | ✅ OK |
| `ofer` | boolean | required | ✓ Sí | ✓ Sí | ✅ OK |
| `carousel` | boolean | ❌ NO EXISTE | ❌ NO | ⚠️ Podría | ❌ **SE PIERDE** |
| `outstanding` | boolean | ❌ NO EXISTE | ❌ NO | ⚠️ Podría | ❌ **SE PIERDE** |

### Producción/Rendimiento

| Campo | Frontend envía | Schema espera | Backend (create) guarda | Backend (update) guarda | Resultado |
|-------|---|---|---|---|---|
| `yieldQuantity` | number | default: 1 | ❌ NO | ✓ Sí (via update) | ❌ **SE PIERDE en POST** |
| `yieldUnit` | enum | default: "unidad" | ❌ NO | ✓ Sí (via update) | ❌ **SE PIERDE en POST** |
| `yieldName` | string | default: "" | ❌ NO | ✓ Sí (via update) | ❌ **SE PIERDE en POST** |

---

## 8. RECOMENDACIONES ORDENADAS POR PRIORIDAD

### 🔴 CRÍTICO (Debe hacerse ya)

#### 1. Agregar `stage` en createOne()
**Archivo:** [cake.controller.js](Breskitchen-server/controllers/cake.controller.js#L119)

```javascript
ingredients: cake.ingredients.map((ingredientData) => ({
  ingredient: ingredientData.ingredient,
  quantity: ingredientData.quantity,
  stage: ingredientData.stage              // AGREGAR ESTA LÍNEA
})),
```

#### 2. Agregar campos de producción en createOne()
**Archivo:** [cake.controller.js](Breskitchen-server/controllers/cake.controller.js#L114)

```javascript
Cake.create({
  name: cake.name,
  description: cake.description,
  price: cake.price,
  ofer: cake.ofer,
  image: cake.image,
  category: cake.category,
  ingredients: [...],
  yieldQuantity: cake.yieldQuantity,      // AGREGAR
  yieldUnit: cake.yieldUnit,              // AGREGAR
  yieldName: cake.yieldName,              // AGREGAR
})
```

#### 3. Agregar campos `carousel` y `outstanding` al schema
**Archivo:** [models/cake.js](Breskitchen-server/models/cake.js#L10)

```javascript
const cakeSchema = new Schema({
  // ...existentes...
  ofer: { type: Boolean, required: true },
  
  // AGREGAR ESTOS:
  carousel: { type: Boolean, default: false },
  outstanding: { type: Boolean, default: false },
  
  image: { type: String, required: true },
  // ...resto...
});
```

#### 4. Agregar `carousel` y `outstanding` al createOne()
**Archivo:** [cake.controller.js](Breskitchen-server/controllers/cake.controller.js#L114)

```javascript
Cake.create({
  name: cake.name,
  description: cake.description,
  price: cake.price,
  ofer: cake.ofer,
  carousel: cake.carousel,                // AGREGAR
  outstanding: cake.outstanding,          // AGREGAR
  image: cake.image,
  category: cake.category,
  ingredients: [...],
  // ...
})
```

---

### 🟡 ALTO (Debería hacerse pronto)

#### 5. Limpiar código de `validIngredientsIds`
**Archivo:** [cake.controller.js](Breskitchen-server/controllers/cake.controller.js#L104)

```javascript
// ELIMINAR ESTAS LÍNEAS (no se usan):
// const ingredientsIds = cake.ingredients.map((ingredient) => {
//   if (/^[0-9a-fA-F]{24}$/.test(ingredient.ingredientId)) {
//     return new mongoose.Types.ObjectId(ingredient.ingredientId);
//   } else {
//     return null;
//   }
// });
// const validIngredientsIds = ingredientsIds.filter((id) => id !== null);
```

#### 6. Agregar validadores completos para PUT
**Archivo:** [validators.js](Breskitchen-server/middleware/validators.js#L140)

```javascript
const updateCakeValidators = [
  param('id').isMongoId(),
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('description').optional().trim().isLength({ min: 10, max: 500 }),
  body('price').optional().isFloat({ min: 0.01 }),
  body('category').optional().trim().isLength({ min: 2, max: 50 }),
  body('ofer').optional().isBoolean(),
  body('carousel').optional().isBoolean(),          // AGREGAR
  body('outstanding').optional().isBoolean(),       // AGREGAR
  body('image').optional().isURL(),                 // AGREGAR
  body('ingredients')                               // AGREGAR (igual que create)
    .optional()
    .isArray()
    .custom((ingredients) => {
      const validStages = ["bizcochuelo", "relleno", "cobertura", "decoracion", "otro", "default"];
      ingredients.forEach((ing) => {
        if (!ing.ingredient || typeof ing.quantity !== 'number' || ing.quantity <= 0) {
          throw new Error('Each ingredient must have a valid ID and positive quantity');
        }
        if (ing.stage && !validStages.includes(ing.stage)) {
          throw new Error(`Invalid stage. Must be one of: ${validStages.join(', ')}`);
        }
      });
      return true;
    }),
];
```

---

### 🟢 BAJO (Limpieza de código)

#### 7. Documentar en comentarios la estructura esperada
**Archivo:** [cake.controller.js](Breskitchen-server/controllers/cake.controller.js#L104)

```javascript
/**
 * Crea una nueva receta (cake)
 * 
 * Estructura esperada en req.body:
 * {
 *   name: string (2-100 chars)
 *   description: string (10-500 chars)
 *   price: number (> 0)
 *   ofer: boolean
 *   carousel: boolean
 *   outstanding: boolean
 *   image: string (valid URL)
 *   category: string (2-50 chars)
 *   yieldQuantity: number (default: 1)
 *   yieldUnit: string (default: "unidad")
 *   yieldName: string (default: "")
 *   ingredients: [{
 *     ingredient: ObjectId (string),
 *     quantity: number (> 0),
 *     stage: string (bizcochuelo|relleno|cobertura|decoracion|otro)
 *   }]
 * }
 */
const createOne = async (req, res) => {
```

---

## 9. PRUEBAS RECOMENDADAS

### POST /api/cakes - Crear con ingredientes y stage

```javascript
const testPayload = {
  name: "Torta de Chocolate",
  description: "Una deliciosa torta de chocolate con cobertura crocante",
  price: 450,
  ofer: false,
  carousel: true,
  outstanding: false,
  image: "https://example.com/chocolate-cake.jpg",
  category: "Tortas",
  yieldQuantity: 2,
  yieldUnit: "porciones",
  yieldName: "Porción",
  ingredients: [
    {
      ingredient: "64f5d8ab1c9d4a2b5c6e7f8g",  // ID válido de ingrediente
      quantity: 250,
      stage: "bizcochuelo"
    },
    {
      ingredient: "64f5e8cd1c9d4a2b5c6e7f9h",
      quantity: 500,
      stage: "relleno"
    },
    {
      ingredient: "64f5f9ef1c9d4a2b5c6e7f0i",
      quantity: 300,
      stage: "cobertura"
    }
  ]
};

// Esperado: Se guardan TODOS los campos incluyendo stage y campos de producción
```

### Validar respuesta GET

```javascript
// GET /api/cakes/:id

// Esperado:
{
  "_id": "...",
  "name": "Torta de Chocolate",
  "ingredients": [
    {
      "ingredient": "64f5d8ab1c9d4a2b5c6e7f8g",
      "quantity": 250,
      "stage": "bizcochuelo"              // ✓ stage debe estar presente
    },
    // ...
  ],
  "carousel": true,                       // ✓ carousel debe estar presente
  "outstanding": false,                   // ✓ outstanding debe estar presente
  "yieldQuantity": 2,
  "yieldUnit": "porciones",
  "yieldName": "Porción",
  // ...
}
```

---

## 10. CONCLUSIÓN

El sistema tiene **4 bugs principales**:

1. **Stage no persiste** → Se pierden ingredientes agrupados por etapa
2. **Campos producción no se crean** → Rendimiento de receta incorrecto
3. **Campos carousel/outstanding no existen** → Se pierden al crear
4. **Código muerto de validación** → Genera confusión

**Estado actual:** Funciona parcialmente pero **pierde datos críticos** al crear recetas.

**Impacto:** 🔴 CRÍTICO - Los usuarios pueden crear recetas pero los ingredientes se guardan sin ubicación de etapa.

