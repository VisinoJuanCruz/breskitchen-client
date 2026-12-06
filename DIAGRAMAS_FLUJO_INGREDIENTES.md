# DIAGRAMA DE FLUJO - Integración Ingredientes Frontend-Backend

## Diagrama 1: FLUJO COMPLETO DE DATOS AL CREAR RECETA (POST)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                                      │
│                      form-recipes.jsx                                        │
└─────────────────────────────────────────────────────────────────────────────┘

Estado (useState):
┌─────────────────────────────────────────────────────────────────────────────┐
│ ingredientsByStage = {                                                       │
│   bizcochuelo: [                                                             │
│     { ingredient: "64f5d8ab...", quantity: 250 }  ← ID como string           │
│   ],                                                                          │
│   relleno: [                                                                 │
│     { ingredient: "64f5e8cd...", quantity: 500 }                             │
│   ]                                                                           │
│ }                                                                             │
│                                                                              │
│ cakeData = {                                                                 │
│   name: "Torta de Chocolate",                                               │
│   description: "...",                                                        │
│   price: 450,                                                                │
│   ofer: false,                                                               │
│   carousel: true,        ← ENVIADO AL BACKEND                               │
│   outstanding: false,    ← ENVIADO AL BACKEND                               │
│   yieldQuantity: 2,      ← ENVIADO AL BACKEND                               │
│   yieldUnit: "porciones",← ENVIADO AL BACKEND                               │
│   yieldName: "Porción",  ← ENVIADO AL BACKEND                               │
│   image: "...",                                                              │
│   category: "Tortas",                                                        │
│   # ingredients: [] ← Se reemplaza con allIngredients                       │
│ }                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

handleSubmit() - Conversión de estructura (línea 165-180):
┌─────────────────────────────────────────────────────────────────────────────┐
│ const allIngredients = [];                                                   │
│ Object.entries(ingredientsByStage).forEach(([stage, ingredients]) => {       │
│   ingredients.forEach(ing => {                                               │
│     allIngredients.push({                                                    │
│       ingredient: ing.ingredient,  ← ObjectId como string                    │
│       quantity: ing.quantity,      ← número                                  │
│       stage: stage                 ← "bizcochuelo" | "relleno" etc          │
│     });                                                                       │
│   });                                                                         │
│ });                                                                           │
└─────────────────────────────────────────────────────────────────────────────┘

Objeto final (cakeDataWithIngredients):
┌─────────────────────────────────────────────────────────────────────────────┐
│ {                                                                             │
│   name: "Torta de Chocolate",                                               │
│   description: "...",                                                        │
│   price: 450,                                                                │
│   ofer: false,                                                               │
│   carousel: true,                                                            │
│   outstanding: false,                                                        │
│   yieldQuantity: 2,                                                          │
│   yieldUnit: "porciones",                                                    │
│   yieldName: "Porción",                                                      │
│   image: "...",                                                              │
│   category: "Tortas",                                                        │
│   ingredients: [                                                             │
│     { ingredient: "64f5d8ab...", quantity: 250, stage: "bizcochuelo" },     │
│     { ingredient: "64f5e8cd...", quantity: 500, stage: "relleno" },         │
│     { ingredient: "64f5f9ef...", quantity: 300, stage: "cobertura" }        │
│   ]                                                                           │
│ }                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                              │
                              │
                    POST /api/cakes
                    Content-Type: application/json
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                     MIDDLEWARE (Express)                                     │
│                    middleware/validators.js                                  │
└─────────────────────────────────────────────────────────────────────────────┘

createCakeValidators[] ejecuta:
┌─────────────────────────────────────────────────────────────────────────────┐
│ ✓ Valida name (2-100 chars)                                                 │
│ ✓ Valida description (10-500 chars)                                         │
│ ✓ Valida price (> 0)                                                        │
│ ✓ Valida ofer (boolean)                                                     │
│ ✓ Valida carousel (boolean)                                                 │
│ ✓ Valida outstanding (boolean)                                              │
│ ✓ Valida category (2-50 chars)                                              │
│ ✓ Valida image (URL válida)                                                 │
│                                                                              │
│ ingredients validator:                                                       │
│ ├─ ✓ Checa que sea array con min 1 elemento                                 │
│ ├─ Para cada ingredient:                                                    │
│ │  ├─ ✓ ing.ingredient existe y es truthy                                   │
│ │  ├─ ✓ typeof ing.quantity === 'number' && quantity > 0                    │
│ │  └─ ✓ Si existe ing.stage, validar que esté en enum                       │
│ └─ Si falla: retorna 400 con errores                                        │
│                                                                              │
│ handleValidationErrors middleware:                                           │
│ └─ Si hay errores: return 400 JSON { errors: [...] }                        │
│ └─ Si OK: next() → continúa a createOne()                                   │
└─────────────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                     CONTROLADOR                                              │
│                 controllers/cake.controller.js                               │
│                      createOne()                                             │
└─────────────────────────────────────────────────────────────────────────────┘

const createOne = async (req, res) => {
  const cake = req.body;  // ← Recibe object completo validado
  
  // ⚠️ CÓDIGO MUERTO (línea 106-110)
  const ingredientsIds = cake.ingredients.map((ingredient) => {
    if (/^[0-9a-fA-F]{24}$/.test(ingredient.ingredientId)) {
      //                                    ↑
      //                      ❌ MISMATCH: frontend envía 'ingredient'
      //                                   no 'ingredientId'
      return new mongoose.Types.ObjectId(ingredient.ingredientId);
    }
    return null;
  });
  const validIngredientsIds = ingredientsIds.filter(id => id !== null);
  // ❌ validIngredientsIds nunca se usa
  
  // ✓ CREACIÓN DEL DOCUMENTO
  Cake.create({
    name: cake.name,                    // ✓ Se guarda
    description: cake.description,      // ✓ Se guarda
    price: cake.price,                  // ✓ Se guarda
    ofer: cake.ofer,                    // ✓ Se guarda
    image: cake.image,                  // ✓ Se guarda
    category: cake.category,            // ✓ Se guarda
    
    // ❌ PROBLEMA #1: carousel NO en schema
    // ❌ PROBLEMA #2: outstanding NO en schema
    // ❌ PROBLEMA #3: NO guarda yieldQuantity, yieldUnit, yieldName
    
    ingredients: cake.ingredients.map((ingredientData) => ({
      ingredient: ingredientData.ingredient,  // ✓ Se guarda bien
      quantity: ingredientData.quantity,      // ✓ Se guarda bien
      // ❌ CRÍTICO: FALTA stage: ingredientData.stage
      // └─ Esto causa que stage siempre sea "default" en BD
    })),
  })
  .then(createdCake => {
    res.status(201).json(createdCake);
  })
  .catch(error => {
    res.status(500).json({ error: "Error al crear el pastel" });
  });
}

┌─────────────────────────────────────────────────────────────────────────────┐
│                      ⚠️ RESUMEN DE PROBLEMAS                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│ 1. ❌ stage NO se guarda    → Ingredientes sin ubicación de etapa            │
│ 2. ❌ carousel NO en schema → Campo perdido al crear                         │
│ 3. ❌ outstanding NO en schema → Campo perdido al crear                      │
│ 4. ❌ yieldQuantity No se guarda → Rendimiento perdido                       │
│ 5. ❌ yieldUnit NO se guarda → Unidad perdida                                │
│ 6. ❌ yieldName NO se guarda → Nombre de rendimiento perdido                 │
└─────────────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        BD (MongoDB)                                          │
│                                                                              │
│ Cake {                                                                       │
│   _id: "64f5da8b1c9d4a2b5c6e7f1k",                                          │
│   name: "Torta de Chocolate",                                               │
│   category: "Tortas",                                                        │
│   price: 450,                                                                │
│   ofer: false,                                                               │
│   image: "...",                                                              │
│   description: "...",                                                        │
│   discountRate: 0,                                                           │
│                                                                              │
│   🔴 carousel: undefined        ← NO SE GUARDÓ                              │
│   🔴 outstanding: undefined     ← NO SE GUARDÓ                              │
│   🔴 yieldQuantity: 1           ← VALOR DEFAULT (debería ser 2)             │
│   🔴 yieldUnit: "unidad"        ← VALOR DEFAULT (debería ser "porciones")   │
│   🔴 yieldName: ""              ← VALOR DEFAULT (debería ser "Porción")     │
│                                                                              │
│   ingredients: [                                                             │
│     {                                                                        │
│       _id: ObjectId,                                                         │
│       ingredient: ObjectId("64f5d8ab..."),                                  │
│       quantity: 250,                                                         │
│       🔴 stage: "default"       ← PERDIÓ "bizcochuelo"                      │
│     },                                                                       │
│     {                                                                        │
│       _id: ObjectId,                                                         │
│       ingredient: ObjectId("64f5e8cd..."),                                  │
│       quantity: 500,                                                         │
│       🔴 stage: "default"       ← PERDIÓ "relleno"                          │
│     },                                                                       │
│     {                                                                        │
│       _id: ObjectId,                                                         │
│       ingredient: ObjectId("64f5f9ef..."),                                  │
│       quantity: 300,                                                         │
│       🔴 stage: "default"       ← PERDIÓ "cobertura"                        │
│     }                                                                        │
│   ],                                                                         │
│   createdAt: 2026-09-12T...,                                                │
│   updatedAt: 2026-09-12T...                                                 │
│ }                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Diagrama 2: FLUJO DE EDICIÓN (PUT) - MÁS CORRECTO

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    EditRecipe.jsx - handleSubmit()                           │
│                    (Líneas 169-193)                                          │
└─────────────────────────────────────────────────────────────────────────────┘

cakeDataWithIngredients = {
  ...cakeData,                    // Todos los campos previos
  ingredients: allIngredients,    // Estructura correcta con stage
  price: parseInt(...),
  discountRate: parseInt(...)
}

                              │
                    PUT /api/cakes/:id
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    updateCakeValidators[]                                    │
│                  (Líneas 140-165 en validators.js)                          │
├─────────────────────────────────────────────────────────────────────────────┤
│ ⚠️ PROBLEMA: Los validadores son muy simples                               │
│    - No incluyen validador para 'ingredients'                               │
│    - No incluyen validador para 'carousel', 'outstanding'                   │
│    - No incluyen validador para 'image'                                     │
│                                                                              │
│    Esto permite que datos inválidos pasen sin validar                       │
└─────────────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                 updateOne() - cake.controller.js                             │
│                        (Líneas 37-57)                                        │
│                                                                              │
│ const updateOne = async (req, res) => {                                     │
│   const updatedCakeData = req.body;                                         │
│                                                                              │
│   const updatedCake = await Cake.findByIdAndUpdate(                         │
│     cakeId,                                                                 │
│     updatedCakeData,  ← Pasa TODO lo recibido (mejor que create)            │
│     { new: true }                                                           │
│   );                                                                         │
│                                                                              │
│   res.json(updatedCake);                                                    │
│ }                                                                             │
│                                                                              │
│ ✓ La BD actualiza todos los campos                                          │
│ ✓ stage SE GUARDA correctamente                                            │
│ ✓ carousel, outstanding SE GUARDAN correctamente                            │
│ ✓ yieldQuantity, yieldUnit, yieldName SE GUARDAN                            │
└─────────────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        BD (MongoDB)                                          │
│                                                                              │
│ Cake {                                                                       │
│   ...                                                                        │
│   carousel: true              ← ✓ ACTUALIZADO                               │
│   outstanding: false          ← ✓ ACTUALIZADO                               │
│   yieldQuantity: 2            ← ✓ ACTUALIZADO                               │
│   yieldUnit: "porciones"      ← ✓ ACTUALIZADO                               │
│   yieldName: "Porción"        ← ✓ ACTUALIZADO                               │
│   ingredients: [                                                             │
│     {                                                                        │
│       ingredient: ObjectId,                                                 │
│       quantity: 250,                                                         │
│       stage: "bizcochuelo"    ← ✓ ACTUALIZADO                               │
│     },                                                                       │
│     ...                                                                      │
│   ]                                                                          │
│ }                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

✓ PUT funciona mejor que POST por esto
```

---

## Diagrama 3: COMPARATIVA CREATEONE vs UPDATEONE

```
┌──────────────────────────────────────┬──────────────────────────────────────┐
│         POST (createOne)             │         PUT (updateOne)             │
├──────────────────────────────────────┼──────────────────────────────────────┤
│ Cake.create({                        │ Cake.findByIdAndUpdate(              │
│   name: ...,                         │   cakeId,                            │
│   description: ...,                  │   req.body,    ← TODO lo recibido    │
│   price: ...,                        │   { new: true}                       │
│   ofer: ...,                         │ )                                    │
│   image: ...,                        │                                      │
│   category: ...,                     │ ✓ carousel: ¿GUARDA?                 │
│   // ❌ NO carousel                  │   ✓ outstanding: ¿GUARDA?            │
│   // ❌ NO outstanding               │   ✓ yieldQuantity: GUARDA            │
│   // ❌ NO yieldQuantity             │   ✓ yieldUnit: GUARDA                │
│   // ❌ NO yieldUnit                 │   ✓ yieldName: GUARDA                │
│   // ❌ NO yieldName                 │                                      │
│   ingredients: [{                    │   ingredients son complejos          │
│     ingredient: ...,                 │   Si fallocea: actualizaría incompleto│
│     quantity: ...,                   │                                      │
│     // ❌ NO stage                   │ ⚠️ Sin validación, podrían entrar    │
│   }]                                 │    datos malformados                 │
│ })                                   │                                      │
│                                      │                                      │
│ ❌ FALLA: Pierde 6 campos críticos   │ ✓ MEJOR: Preserva todos los campos  │
└──────────────────────────────────────┴──────────────────────────────────────┘
```

---

## Diagrama 4: SCHEMA vs REALIDAD

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        Schema (models/cake.js)                              │
└─────────────────────────────────────────────────────────────────────────────┘

Cake {
  name ✓                              Frontend envía ✓
  description ✓                        Frontend envía ✓
  category ✓                           Frontend envía ✓
  price ✓                              Frontend envía ✓
  discountRate: { default: 0 } ✓        Frontend NO envía (usa default) ⚠️
  ofer ✓                               Frontend envía ✓
  image ✓                              Frontend envía ✓
  
  ❌ carousel: NO EXISTE               Frontend envía ❌
  ❌ outstanding: NO EXISTE            Frontend envía ❌
  
  ingredients [{                       Frontend envía ✓
    ingredient: ObjectId ✓             Frontend envía ✓
    quantity: number ✓                 Frontend envía ✓
    stage: enum ✓                      Frontend envía, pero...
      └─ default: "default" ⚠️         [createOne NO GUARDA STAGE]
                                       [updateOne SÍ guarda stage]
  }]
  
  yieldQuantity: { default: 1 } ✓      Frontend envía 2, pero...
                                       [createOne NO GUARDA: usado default 1]
                                       [updateOne SÍ guarda: actualizado 2]
                                       
  yieldUnit: { default: "unidad" } ✓   Frontend envía "porciones", pero...
                                       [createOne NO GUARDA: usado default]
                                       [updateOne SÍ guarda: actualizado]
                                       
  yieldName: { default: "" } ✓         Frontend envía "Porción", pero...
                                       [createOne NO GUARDA: usado default]
                                       [updateOne SÍ guarda: actualizado]
  
  timestamps ✓
}

┌─────────────────────────────────────────────────────────────────────────────┐
│                        LEYENDA                                               │
├─────────────────────────────────────────────────────────────────────────────┤
│ ✓ Existe y se guarda correctamente                                          │
│ ✓ Existe pero con default                                                   │
│ ❌ NO existe en schema                                                       │
│ ⚠️ Existe pero no se guarda en createOne                                    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Diagrama 5: MATRIZ DE RESPONSABILIDAD

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  CAMPO          │ FRONTEND │ VALIDADOR │ createOne │ updateOne │ SCHEMA    │
├─────────────────┼──────────┼───────────┼───────────┼───────────┼───────────┤
│ name            │    ✓     │     ✓     │     ✓     │     ✓     │    ✓      │
│ description     │    ✓     │     ✓     │     ✓     │     ✓     │    ✓      │
│ price           │    ✓     │     ✓     │     ✓     │     ✓     │    ✓      │
│ category        │    ✓     │     ✓     │     ✓     │     ✓     │    ✓      │
│ ofer            │    ✓     │     ✓     │     ✓     │     ✓     │    ✓      │
│ image           │    ✓     │     ✓     │     ✓     │     ✓     │    ✓      │
│ discountRate    │    ✗     │     ✗     │     ✗     │     ✓     │    ✓      │
├─────────────────┼──────────┼───────────┼───────────┼───────────┼───────────┤
│ carousel        │    ✓     │     ✓     │     ✗     │     ⚠️    │    ✗      │
│ outstanding     │    ✓     │     ✓     │     ✗     │     ⚠️    │    ✗      │
├─────────────────┼──────────┼───────────┼───────────┼───────────┼───────────┤
│ yieldQuantity   │    ✓     │     ✗     │     ✗     │     ✓     │    ✓      │
│ yieldUnit       │    ✓     │     ✗     │     ✗     │     ✓     │    ✓      │
│ yieldName       │    ✓     │     ✗     │     ✗     │     ✓     │    ✓      │
├─────────────────┼──────────┼───────────┼───────────┼───────────┼───────────┤
│ ingredient.id   │    ✓     │     ✓     │     ✓     │     ✓     │    ✓      │
│ ingredient.qty  │    ✓     │     ✓     │     ✓     │     ✓     │    ✓      │
│ ingredient.stage│    ✓     │     ✓     │     ✗     │     ✓     │    ✓      │
├─────────────────┼──────────┼───────────┼───────────┼───────────┼───────────┤

LEYENDA:
  ✓  = Implementado correctamente
  ✗  = No implementado
  ⚠️ = Implementado pero no validate (updateOne pasa todo directo)
  ✗  = Campo no existe en schema
  
PROBLEMAS IDENTIFICADOS (✗ en createOne):
  • carousel, outstanding: No se guardan en POST
  • yieldQuantity, yieldUnit, yieldName: No se guardan en POST
  • ingredient.stage: No se guarda en POST
  
RIESGOS EN UPDATEONE:
  • carousel, outstanding: Sin validar (podrían recibir valores inválidos)
  • Pero se guardan porque schema permite cualquier campo
```

---

## Diagrama 6: CICLO DE VIDA DE UN INGREDIENTE CON STAGE

```
Frontend (Forma):
┌─────────────────────────┐
│ Ingrediente seleccionado │
│ bizcochuelo (flour)      │
│ 250g                     │
└─────────────────────────┘
           │
           ▼
   ingredientsByStage
┌─────────────────────────┐
│ bizcochuelo: [          │
│   {                     │
│     ingredient: "...",  │
│     quantity: 250       │
│   }                     │
│ ]                       │
└─────────────────────────┘
           │
           ▼
   handleSubmit() - Agregar stage
┌──────────────────────────────┐
│ {                            │
│   ingredient: "...",         │
│   quantity: 250,             │
│   stage: "bizcochuelo"   ← Se agrega aquí│
│ }                            │
└──────────────────────────────┘
           │
           ▼
    POST /api/cakes
┌──────────────────────────────┐
│ {                            │
│   ingredients: [{           │
│     ingredient: "...",       │
│     quantity: 250,           │
│     stage: "bizcochuelo"     │
│   }]                         │
│ }                            │
└──────────────────────────────┘
           │
           ▼
  Validators (validación OK)
┌──────────────────────────────┐
│ ing.ingredient: ✓            │
│ ing.quantity > 0: ✓           │
│ ing.stage in enum: ✓          │
│ → PASA                       │
└──────────────────────────────┘
           │
           ▼
    createOne() - ❌ AQUÍ SE PIERDE STAGE
┌──────────────────────────────┐
│ Cake.create({                │
│   ingredients: [{            │
│     ingredient: "...",       │
│     quantity: 250            │
│     // ❌ stage se omite     │
│   }]                         │
│ })                           │
└──────────────────────────────┘
           │
           ▼
    MongoDB guarda
┌──────────────────────────────┐
│ ingredients: [{              │
│   ingredient: ObjectId,      │
│   quantity: 250,             │
│   stage: "default"   ← 🔴 Se perdió │
│ }]                           │
└──────────────────────────────┘
           │
           ▼
    GET /api/cakes/:id
┌──────────────────────────────┐
│ ingredients: [{              │
│   ingredient: {...},         │
│   quantity: 250,             │
│   stage: "default"   ← Frontend lo obtiene 🔴│
│ }]                           │
└──────────────────────────────┘
           │
           ▼
   EditRecipe.jsx - Reconversión
┌──────────────────────────────────┐
│ ingredientsByStage = {            │
│   bizcochuelo: [],                │
│   relleno: [],                    │
│   cobertura: [],                  │
│   decoracion: [],                 │
│   otro: [                         │
│     {                             │
│       ingredient: "...",          │
│       quantity: 250,              │
│       stage: "default"   ← 🔴 Va a "otro" porque no│
│     }                             │     es reconocido
│   ]                               │
│ }                                 │
│                                   │
│ El usuario ve el ingrediente en   │
│ "otro" en vez de "bizcochuelo" 🔴 │
└──────────────────────────────────┘

CONCLUSIÓN:
  El stage se pierde en POST
  ↓
  Se guarda como "default"
  ↓
  Frontend no lo reconoce al editar
  ↓
  Se agrupa en "otro" por defecto
  ↓
  Data corruption ❌
```

