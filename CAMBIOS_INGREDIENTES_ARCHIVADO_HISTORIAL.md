# Cambios: archivado, protección de recetas e historial de precios

## Comportamiento implementado

- `Ingredient.isActive` permite archivar/reactivar ingredientes.
- Los documentos existentes que no tienen `isActive` siguen considerándose activos.
- `GET /api/ingredients` devuelve solo activos por defecto.
- `GET /api/ingredients?includeArchived=true` devuelve todos los ingredientes; lo usa la pantalla de stock.
- Las nuevas recetas no pueden incluir ingredientes archivados o inexistentes.
- Archivar no elimina ni modifica recetas existentes.
- La eliminación física responde `409 Conflict` si una receta utiliza el ingrediente.
- También se bloquea la eliminación física si hay historial de precios, para no perder la trazabilidad.
- Los cambios de precio realizados desde el editor general o desde la edición rápida se registran con fecha y hora.
- El guardado del precio y su historial se realiza en una transacción MongoDB.
- Se agregó `GET /api/ingredients/:id/price-history` para consultar los cambios ordenados del más reciente al más antiguo.

## Rutas nuevas

| Método | Ruta | Uso |
|---|---|---|
| PATCH | `/api/ingredients/:id/archive` | Archivar |
| PATCH | `/api/ingredients/:id/restore` | Reactivar |
| GET | `/api/ingredients/:id/price-history` | Consultar historial |

## Prueba local recomendada

1. Hacer backup de la base MongoDB.
2. Iniciar backend y frontend localmente.
3. Abrir Mi stock: los ingredientes actuales deben aparecer como activos.
4. Archivar un ingrediente y comprobar que pasa al filtro Archivados.
5. Abrir el formulario de una receta nueva: el ingrediente archivado no debe aparecer.
6. Intentar enviar una receta nueva con el ID de un ingrediente archivado: el backend debe responder `400`.
7. Abrir una receta existente que ya usa ese ingrediente: debe seguir mostrando su referencia.
8. Intentar eliminar físicamente un ingrediente utilizado por una receta: debe responder `409` e informar las recetas asociadas.
9. Modificar el precio desde la edición rápida y desde el modal: ambos cambios deben aparecer en Historial de precios con fecha y hora.
10. Reactivar el ingrediente y verificar que vuelve a aparecer en los formularios de nuevas recetas.

## Consideraciones de despliegue

- No requiere migración destructiva. Los documentos antiguos sin `isActive` se interpretan como activos mediante consultas `$ne: false`.
- MongoDB debe soportar transacciones (Atlas normalmente lo hace al operar como replica set).
- Desplegar primero backend y después frontend.
- No ejecutar pruebas de eliminación ni cambios de precio sobre producción: probar en local con una copia de datos.
- El historial anterior que no se haya registrado en `IngredientPriceHistory` no se puede reconstruir automáticamente; el registro comienza con los cambios hechos desde esta versión.
