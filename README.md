# Entre párrafos

Sitio web de una librería en línea: catálogo, carrito, promociones y pedido.
Hecho con HTML, CSS y JavaScript (sin dependencias ni paso de compilación).

## Estructura

```
/
├── index.html
├── catalogo.html
├── carrito.html
├── promociones.html
├── pedido.html
├── 404.html
├── .nojekyll
├── .gitignore
├── README.md
└── assets/
    ├── css/estilos.css
    ├── js/   (comun, catalogo, carrito, promociones, pedido)
    └── img/  (logo.svg y libros/*.svg)
```

`index.html` está en la raíz, que es lo que GitHub Pages necesita.

## Publicar en GitHub Pages

1. Crea un repositorio nuevo en GitHub (por ejemplo `entre-parrafos`).
2. Sube **el contenido** de esta carpeta (no la carpeta en sí):
   - Desde la web: *Add file → Upload files* y arrastra todo lo que hay dentro
     (incluida la carpeta `assets`). Los archivos ocultos (`.nojekyll`, `.gitignore`)
     se suben con git; desde la web agrégalos aparte si no aparecen.
   - Con git:
     ```
     git init
     git add .
     git commit -m "Primera versión"
     git branch -M main
     git remote add origin https://github.com/TU-USUARIO/entre-parrafos.git
     git push -u origin main
     ```
3. En el repositorio: **Settings → Pages → Build and deployment →
   Deploy from a branch → `main` / `/ (root)` → Save**.
4. Tu sitio quedará en `https://TU-USUARIO.github.io/entre-parrafos/`.

Todas las rutas son relativas, así que funciona tanto en la raíz de un dominio
como dentro de un subdirectorio de GitHub Pages.

## Probar en local

Abre `index.html` en el navegador.
