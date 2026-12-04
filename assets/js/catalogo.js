//CATÁLOGO: filtra los libros por género y texto,y permite agregarlos al carrito.

const filtroGenero = document.getElementById("filtroGenero");
const buscador = document.getElementById("buscador");
const contador = document.getElementById("contador");
const sinResultados = document.getElementById("sinResultados");
const mensajeCatalogo = document.getElementById("mensajeCatalogo");

const tarjetas = document.querySelectorAll(".libro");
const botonesAgregar = document.querySelectorAll(".btn-agregar");

// Bucle for + operador ternario: etiqueta cada libro según su precio
function etiquetarEdiciones() {
  for (let i = 0; i < tarjetas.length; i++) {
    const precio = Number(tarjetas[i].dataset.precio);
    const etiqueta = tarjetas[i].querySelector(".etiqueta");
    etiqueta.textContent = precio >= 60 ? "Edición especial" : "Edición regular";
  }
}

// Eventos change/input: muestra u oculta libros según los filtros
function filtrarLibros() {
  const genero = filtroGenero.value;
  const texto = buscador.value.trim().toLowerCase();
  let visibles = 0;

  for (let i = 0; i < tarjetas.length; i++) {
    const tarjeta = tarjetas[i];
    const titulo = tarjeta.dataset.titulo.toLowerCase();
    const autor = tarjeta.dataset.autor.toLowerCase();

    const coincideGenero = (genero === "todos" || tarjeta.dataset.genero === genero);
    const coincideTexto = (titulo.includes(texto) || autor.includes(texto));

    if (coincideGenero && coincideTexto) {
      tarjeta.classList.remove("oculto");
      visibles++;
    } else {
      tarjeta.classList.add("oculto");
    }
  }

  contador.textContent = "Mostrando " + visibles + " de " + tarjetas.length + " libros.";

  if (visibles === 0) {
    sinResultados.classList.remove("oculto");
  } else {
    sinResultados.classList.add("oculto");
  }
}

// Evento click: agrega el libro al carrito (tapa blanda, 1unidad)
function agregarAlCarrito(evento) {
  const tarjeta = evento.target.closest(".libro");
  const titulo = tarjeta.dataset.titulo;
  const precio = Number(tarjeta.dataset.precio);
  const imagen = tarjeta.querySelector("img").getAttribute("src");

  const resultado = agregarProducto(titulo, precio, imagen, "blanda", 1);

  if (resultado.ok) {
    mensajeCatalogo.className = "mensaje ok";
    mensajeCatalogo.innerHTML = resultado.mensaje + " <a href='carrito.html'>Ir al carrito</a>";
  } else {
    mensajeCatalogo.className = "mensaje error";
    mensajeCatalogo.textContent = resultado.mensaje;
  }
}

etiquetarEdiciones();
filtrarLibros();

filtroGenero.addEventListener("change", filtrarLibros);
buscador.addEventListener("input", filtrarLibros);

for (let i = 0; i < botonesAgregar.length; i++) {
  botonesAgregar[i].addEventListener("click", agregarAlCarrito);
}
