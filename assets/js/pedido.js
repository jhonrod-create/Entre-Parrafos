/* PEDIDO: muestra cada libro del carrito, valida el
   formulario y presenta el resumen final. */

const formPedido = document.getElementById("formPedido");
const resumenCarrito = document.getElementById("resumenCarrito");
const erroresPedido = document.getElementById("erroresPedido");
const resumenPedido = document.getElementById("resumenPedido");

// Lee el resumen que dejó guardado la página del carrito
function leerResumen() {
  const texto = localStorage.getItem("resumenCarrito");
  if (texto === null) {
    return null;
  }
  try {
    return JSON.parse(texto);
  } catch (error) {
    return null;
  }
}

const resumen = leerResumen();
const hayCarrito = (resumen !== null && resumen.lineas.length > 0);

// Bucle for: arma una tabla con cada libro, su formato, cantidad y subtotal
function crearTablaProductos(lineas) {
  let filas = "";
  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];
    filas += "<tr>" +
      "<td><div class='celda-prod'><img class='mini-tabla' src='" + linea.img + "' alt=''><span>" + linea.titulo + "</span></div></td>" +
      "<td>" + linea.formato + "</td>" +
      "<td>" + linea.cantidad + "</td>" +
      "<td>S/ " + linea.subtotal.toFixed(2) + "</td>" +
      "</tr>";
  }
  return "<div class='tabla-contenedor'><table class='tabla-productos'>" +
    "<thead><tr><th>Producto</th><th>Formato</th><th>Cant.</th><th>Subtotal</th></tr></thead>" +
    "<tbody>" + filas + "</tbody></table></div>";
}

// Líneas con los descuentos y el total del carrito
function crearDetalleTotales(r) {
  return "<p>Libros en total: " + r.totalLibros + "</p>" +
    "<p>Subtotal: S/ " + r.subtotal.toFixed(2) + "</p>" +
    "<p>Descuento por cantidad (" + r.porcentajeCantidad + " %): - S/ " + r.descuentoCantidad.toFixed(2) + "</p>" +
    "<p>Descuento por cupón (" + r.porcentajeCupon + " %): - S/ " + r.descuentoCupon.toFixed(2) + "</p>" +
    "<p>Envoltura de regalo: S/ " + r.costoRegalo.toFixed(2) + "</p>";
}

// Al abrir la página: mostrar qué hay en el carrito
if (hayCarrito) {
  resumenCarrito.innerHTML =
    crearTablaProductos(resumen.lineas) +
    crearDetalleTotales(resumen) +
    "<p class='total'>Total del carrito: S/ " + resumen.total.toFixed(2) + "</p>" +
    "<p class='nota'>¿Quieres cambiar algo? <a href='carrito.html'>Modifica tu carrito</a>.</p>";
} else {
  resumenCarrito.innerHTML = "<p>Tu carrito está vacío. <a href='catalogo.html'>Elige tus libros en el catálogo</a>.</p>";
}

// Evento submit: valida los datos y muestra el resumen
function procesarPedido(evento) {
  evento.preventDefault(); // evita que la página se recargue

  const nombre = document.getElementById("nombre").value.trim();
  const correo = document.getElementById("correo").value.trim();
  const telefono = document.getElementById("telefono").value.trim();
  const entrega = document.getElementById("entrega").value;
  const direccion = document.getElementById("direccion").value.trim();

  let errores = "";

  // Validaciones
  if (!hayCarrito) {
    errores += "<li>Tu carrito está vacío. Agrega al menos un libro.</li>";
  }
  if (nombre.length < 3) {
    errores += "<li>Escribe tu nombre completo (mínimo 3 letras).</li>";
  }
  if (correo === "" || !correo.includes("@") || !correo.includes(".")) {
    errores += "<li>Escribe un correo válido (ejemplo: JuanPe@correo.com).</li>";
  }
  if (telefono.length !== 9 || isNaN(telefono)) {
    errores += "<li>El teléfono debe tener exactamente 9 números.</li>";
  }
  if (entrega === "delivery" && direccion === "") {
    errores += "<li>Para delivery debes escribir tu dirección.</li>";
  }

  // Si hay errores, se muestran y finalizan
  if (errores !== "") {
    erroresPedido.className = "mensaje error";
    erroresPedido.innerHTML = "Corrige lo siguiente:<ul>" + errores + "</ul>";
    resumenPedido.className = "resultado oculto";
    return;
  }

  // Todo correcto: muestra  el resumen
  const costoEnvio = (entrega === "delivery") ? 8 : 0;
  const totalFinal = resumen.total + costoEnvio;
  const textoEntrega = (entrega === "delivery") ? "Delivery a " + direccion : "Recojo en tienda";

  erroresPedido.innerHTML = "";
  resumenPedido.className = "resultado";
  resumenPedido.innerHTML =
    "<h3>¡Pedido confirmado, " + nombre + "!</h3>" +
    "<p><strong>Correo:</strong> " + correo + "</p>" +
    "<p><strong>Teléfono:</strong> " + telefono + "</p>" +
    "<p><strong>Entrega:</strong> " + textoEntrega + "</p>" +
    "<h3>Libros que compraste</h3>" +
    crearTablaProductos(resumen.lineas) +
    crearDetalleTotales(resumen) +
    "<p>Envío: S/ " + costoEnvio.toFixed(2) + "</p>" +
    "<p class='total'>Total a pagar: S/ " + totalFinal.toFixed(2) + "</p>" +
    "<button type='button' id='btnNuevoPedido' class='boton'>Vaciar carrito y empezar de nuevo</button>";

  document.getElementById("btnNuevoPedido").addEventListener("click", function () {
    guardarCarrito([]);
    localStorage.removeItem("resumenCarrito");
    localStorage.removeItem("cupon");
    window.location.href = "catalogo.html";
  });
}

formPedido.addEventListener("submit", procesarPedido);
