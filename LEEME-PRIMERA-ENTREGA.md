# Breskitchen — Entrega 1: Conversión

Esta entrega mejora el recorrido del visitante desde la página de inicio hasta el envío de un pedido por WhatsApp.

## Archivos incluidos

- `breskitchen-client/src/App.jsx`
- `breskitchen-client/src/config/business.js` (nuevo)
- `breskitchen-client/src/components/Publicity/Publicity.jsx`
- `breskitchen-client/src/components/Publicity/publicity.css`
- `breskitchen-client/src/components/Cart/Cart.jsx`
- `breskitchen-client/src/components/Cart/CartCard.jsx`
- `breskitchen-client/src/components/Cart/cart.css`
- `breskitchen-client/src/components/Footer/Footer.jsx`

## Cambios

1. Centraliza el número comercial de WhatsApp: `5492215113411`.
2. Agrega llamadas a la acción en Inicio para ver productos y consultar por WhatsApp.
3. Explica brevemente cómo realizar un pedido.
4. Agrega al carrito un formulario con nombre, fecha deseada, modalidad de recepción, dirección condicional y observaciones.
5. Genera un mensaje de WhatsApp con productos, cantidades, subtotal y datos del cliente.
6. El mensaje aclara que fecha, disponibilidad y entrega deben ser confirmadas por Breskitchen.
7. Sincroniza los precios con el catálogo actual y marca como no disponibles los productos que ya no se publican.
8. Si no se puede consultar el catálogo o hay productos no disponibles, bloquea el envío para evitar pedidos con precios potencialmente desactualizados.
9. Unifica los enlaces de WhatsApp del pie de página con el número comercial centralizado.

## Aplicación

Extraer el ZIP desde la raíz del repositorio frontend, de forma que se respete la ruta `breskitchen-client/src/...` si estás ubicado un nivel por encima de `Breskitchen-client`.

Antes de aplicar, crear una rama en el repositorio frontend y conservar los cambios locales:

```bash
cd ~/breskitchenSite/breskitchen-client
git switch -c feature/conversion-whatsapp
```

Luego, volver al directorio que contiene ambos repositorios y extraer el ZIP:

```bash
cd ~/breskitchenSite
unzip -o ~/Downloads/Breskitchen-entrega-1-conversion.zip -d .
```

## Pruebas manuales obligatorias

1. Abrir Inicio en escritorio y celular; comprobar ambos botones principales.
2. Abrir el enlace de WhatsApp desde Inicio y desde el pie de página. Confirmar que el destino sea `5492215113411`.
3. Agregar un producto al carrito y comprobar que el precio y subtotal sean correctos.
4. Intentar enviar el pedido sin completar los campos obligatorios: el navegador debe impedirlo.
5. Seleccionar `Retiro` y generar un pedido de prueba.
6. Seleccionar `Entrega a domicilio`: debe aparecer y exigirse la dirección.
7. Verificar que el mensaje incluya nombre, fecha, modalidad, productos, cantidades, subtotal y observaciones.
8. Cambiar el precio de un producto desde la administración y volver al carrito: debe actualizarse al precio vigente al recargar los datos del catálogo.
9. Eliminar/despublicar un producto que esté guardado en el carrito: debe marcarse como no disponible y no permitir enviar el pedido hasta quitarlo.
10. Simular un fallo de conexión del catálogo: el pedido no debe enviarse con precios viejos.

## Alcance y limitaciones

- No modifica backend, modelos, colecciones ni datos de MongoDB.
- No implementa pagos online ni registra pedidos en una base de datos: el envío sigue siendo por WhatsApp.
- La fecha solicitada y la modalidad de recepción son una solicitud del cliente, no una confirmación automática.
- El build de Vite no se pudo ejecutar en el entorno de preparación porque no están instaladas las dependencias (`node_modules`) y `npm ci` no terminó dentro del tiempo disponible. Se verificó la sintaxis JS/JSX y las rutas de imports relativos.
