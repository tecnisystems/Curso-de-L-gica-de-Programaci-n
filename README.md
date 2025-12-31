# Tienda Demo (estilo Odoo Community)

Proyecto de práctica para familiarizarse con el stack front-end similar a Website/Odoo Community (Bootstrap + componentes tipo Owl).

## Uso rápido
- Abre `index.html` en tu navegador (no requiere servidor).
- Explora filtros, orden, búsqueda y carrito en vivo.

## Estructura
- `index.html`: layout principal.
- `assets/css/styles.css`: estilos adicionales (sobre Bootstrap 5).
- `assets/js/app.js`: mini motor de estado + lógica de productos/carrito.

## Cómo integrarlo con Odoo
1. Crea un módulo `website` y coloca estos archivos en `static/src` (ej. `static/src/xml`, `static/src/js`, `static/src/css`).
2. Declara los assets en `__manifest__.py`, añadiendo las rutas en `assets` → `web.assets_frontend`.
3. Reemplaza `productsSeed` y la función `fetchProducts()` con una llamada a `/shop/product` o un controlador personalizado que devuelva JSON.
4. Para checkout real, conecta los eventos de `checkout` con un endpoint que cree `sale.order` / `payment.transaction`.

## Próximos pasos sugeridos
- Añadir login/registro usando los controladores web de Odoo.
- Persistir carrito en `localStorage` o en sesión vía endpoint.
- Internacionalización: extraer cadenas a `po` y usar `_.py` para traducciones en el módulo.
