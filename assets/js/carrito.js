// Atajo para buscar por ID
const $ = id => document.getElementById(id);
const libroCot = $("libroCot"), formato = $("formato"), cantidad = $("cantidad");
const btnAgregar = $("btnAgregar"), mensajeAgregar = $("mensajeAgregar");
const listaCarrito = $("listaCarrito"), totales = $("totales"), regalo = $("regalo");
const mensajeCupon = $("mensajeCupon"), btnQuitarCupon = $("btnQuitarCupon"), btnVaciar = $("btnVaciar");

// CORREGIDO: Ruta real de tu proyecto
const IMG_DEFAULT = "assets/img/logo.svg";

// Formatos
const FORMATOS = {
  blanda:  { nombre: "Tapa blanda", mult: 1 },
  dura:    { nombre: "Tapa dura", mult: 1.3 },
  digital: { nombre: "Digital", mult: 0.8 }
};
const nombreDeFormato = t => FORMATOS[t]?.nombre || "";
const precioPorFormato = (base, t) => base * (FORMATOS[t]?.mult || 1);

// Ayudantes
const mostrarMensaje = (el, tipo, texto) => { el.className = "mensaje " + tipo; el.textContent = texto; };
const esCantidadValida = n => Number.isInteger(n) && n >= 1 && n <= 20;
const sol = n => "S/ " + n.toFixed(2);

// Funciones para guardar / leer
function leerCarrito() {
  try {
    const data = JSON.parse(localStorage.getItem("carrito")) || [];
    // CORREGIDO: Si el producto viejo tiene la ruta mala "img/...", la arregla a "assets/img/..."
    return data.map(item => {
      let img = item.img || IMG_DEFAULT;
      if (img.startsWith("img/")) img = "assets/" + img;
      return { ...item, img };
    });
  } catch { return []; }
}

function guardarCarrito(carrito) {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

function actualizarContador() {
  const contador = $("contadorCarrito");
  if (!contador) return;
  const total = leerCarrito().reduce((s, i) => s + i.cantidad, 0);
  contador.textContent = total;
}

function obtenerDescuentoCupon(codigo, base) {
  if (!codigo) return { valido: false, porcentaje: 0, mensaje: "" };
  if (codigo === "LIBRO10") return { valido: true, porcentaje: 10, mensaje: "Cupón LIBRO10 aplicado: -10%" };
  return { valido: false, porcentaje: 0, mensaje: "Cupón no válido" };
}

function agregarProducto(id, precio, img, formatoSel, cant, tituloForzado) {
  const carrito = leerCarrito();
  const titulo = tituloForzado || id;
  let imagenFinal = img || IMG_DEFAULT;
  // CORREGIDO: Si viene "img/..." lo convierte a "assets/img/..."
  if (imagenFinal.startsWith("img/")) imagenFinal = "assets/" + imagenFinal;

  const existente = carrito.findIndex(p => p.titulo === titulo && p.formato === formatoSel);
  if (existente !== -1) {
    const nuevaCant = carrito[existente].cantidad + cant;
    if (!esCantidadValida(nuevaCant)) return { ok: false, mensaje: "No puedes tener más de 20 de ese libro." };
    carrito[existente].cantidad = nuevaCant;
    carrito[existente].img = imagenFinal;
  } else {
    carrito.push({ titulo, precio: Number(precio), img: imagenFinal, formato: formatoSel, cantidad: cant });
  }
  guardarCarrito(carrito);
  return { ok: true, mensaje: `"${titulo}" agregado al carrito.` };
}

// Acciones
function agregarDesdeFormulario() {
  if (!libroCot.value) return mostrarMensaje(mensajeAgregar, "error", "Elige un libro para agregarlo al carrito.");
  const cant = Number(cantidad.value);
  if (!esCantidadValida(cant)) return mostrarMensaje(mensajeAgregar, "error", "La cantidad debe ser un número entero entre 1 y 20.");

  const opcion = libroCot.options[libroCot.selectedIndex];
  const titulo = opcion.textContent.trim();
  const img = opcion.dataset.img || IMG_DEFAULT;
  const precio = Number(opcion.dataset.precio);

  const res = agregarProducto(libroCot.value, precio, img, formato.value, cant, titulo);
  mostrarMensaje(mensajeAgregar, res.ok ? "ok" : "error", res.mensaje);
  mostrarCarrito();
}

function guardarYMostrar(carrito, msg) {
  guardarCarrito(carrito);
  if (msg) mostrarMensaje(mensajeAgregar, "ok", msg);
  mostrarCarrito();
}

// Dibuja y calcula
function mostrarCarrito() {
  const carrito = leerCarrito();
  const cuponGuardado = localStorage.getItem("cupon") || "";
  actualizarContador();

  if (!carrito.length) {
    listaCarrito.innerHTML = "<p class='vacio'>Tu carrito está vacío. Agrega un libro con el formulario o visita el <a href='catalogo.html'>catálogo</a>.</p>";
    totales.className = "resultado oculto";
    mensajeCupon.textContent = "";
    localStorage.removeItem("resumenCarrito");
    return;
  }

  let subtotal = 0, totalLibros = 0, librosFisicos = 0;
  const lineas = [];
  listaCarrito.innerHTML = carrito.map((item, i) => {
    const precioUnitario = precioPorFormato(item.precio, item.formato);
    const sub = precioUnitario * item.cantidad;
    subtotal += sub; totalLibros += item.cantidad;
    if (item.formato !== "digital") librosFisicos += item.cantidad;

    const imgFinal = item.img || IMG_DEFAULT;
    lineas.push({ titulo: item.titulo, img: imgFinal, formato: nombreDeFormato(item.formato), cantidad: item.cantidad, precioUnitario, subtotal: sub });

    return `<div class='linea-carrito'>
      <img class='mini' src='${imgFinal}' onerror="this.onerror=null; this.src='${IMG_DEFAULT}'" alt='Portada de ${item.titulo}'>
      <div class='linea-info'>
        <strong>${item.titulo}</strong>
        <span>${nombreDeFormato(item.formato)} - ${sol(precioUnitario)} c/u</span>
        <label>Cantidad <input type='number' class='cant-linea' data-indice='${i}' value='${item.cantidad}' min='1' max='20'></label>
      </div>
      <div class='linea-derecha'>
        <p class='precio'>${sol(sub)}</p>
        <button type='button' class='boton btn-eliminar' data-indice='${i}'>Eliminar</button>
      </div>
    </div>`;
  }).join("");

  const porcentajeCantidad = totalLibros >= 5 ? 10 : totalLibros >= 3 ? 5 : 0;
  const descuentoCantidad = subtotal * porcentajeCantidad / 100;
  const baseCupon = subtotal - descuentoCantidad;
  const cupon = obtenerDescuentoCupon(cuponGuardado, baseCupon);
  const descuentoCupon = baseCupon * cupon.porcentaje / 100;

  mensajeCupon.className = cupon.valido ? "mensaje ok" : "mensaje error";
  mensajeCupon.textContent = cuponGuardado ? cupon.mensaje : "";

  const costoRegalo = (regalo.checked && librosFisicos > 0) ? 6 : 0;
  const total = baseCupon - descuentoCupon + costoRegalo;

  totales.className = "resultado";
  totales.innerHTML = `
    <p>Libros en total: ${totalLibros}</p>
    <p>Subtotal: ${sol(subtotal)}</p>
    <p>Descuento por cantidad (${porcentajeCantidad} %): - ${sol(descuentoCantidad)}</p>
    <p>Descuento por cupón (${cupon.porcentaje} %): - ${sol(descuentoCupon)}</p>
    <p>Envoltura de regalo: ${sol(costoRegalo)}</p>
    ${regalo.checked && librosFisicos === 0 ? "<p><em>La envoltura no aplica a libros digitales.</em></p>" : ""}
    <p class='total'>Total: ${sol(total)}</p>`;

  localStorage.setItem("resumenCarrito", JSON.stringify({
    lineas, totalLibros, subtotal, porcentajeCantidad, descuentoCantidad,
    baseCupon, porcentajeCupon: cupon.porcentaje, descuentoCupon, costoRegalo, total
  }));
}

// Eventos
listaCarrito.addEventListener("click", e => {
  const btn = e.target.closest(".btn-eliminar");
  if (!btn) return;
  const i = +btn.dataset.indice, carrito = leerCarrito();
  const titulo = carrito[i].titulo;
  carrito.splice(i, 1);
  guardarYMostrar(carrito, `"${titulo}" se eliminó del carrito.`);
});

listaCarrito.addEventListener("change", e => {
  if (!e.target.classList.contains("cant-linea")) return;
  const i = +e.target.dataset.indice, nueva = +e.target.value;
  if (!esCantidadValida(nueva)) {
    mostrarMensaje(mensajeAgregar, "error", "La cantidad debe ser un número entero entre 1 y 20.");
    return mostrarCarrito();
  }
  const carrito = leerCarrito();
  carrito[i].cantidad = nueva;
  mensajeAgregar.textContent = "";
  guardarYMostrar(carrito);
});

btnAgregar.addEventListener("click", agregarDesdeFormulario);
btnVaciar.addEventListener("click", () => {
  if (!leerCarrito().length) return mostrarMensaje(mensajeAgregar, "error", "Tu carrito ya está vacío.");
  guardarYMostrar([], "Se vació el carrito.");
});
btnQuitarCupon.addEventListener("click", () => { localStorage.removeItem("cupon"); mostrarCarrito(); });
regalo.addEventListener("change", () => { localStorage.setItem("regalo", regalo.checked ? "si" : "no"); mostrarCarrito(); });

regalo.checked = localStorage.getItem("regalo") === "si";
mostrarCarrito();