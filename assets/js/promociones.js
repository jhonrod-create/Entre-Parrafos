/* PROMOCIONES: tabla de descuentos (bucle for) y
   validación de cupones (if / else). */
const tablaDescuentos = document.getElementById("tablaDescuentos");
const cupon = document.getElementById("cupon");
const btnCupon = document.getElementById("btnCupon");
const mensajeCupon = document.getElementById("mensajeCupon");

// Bucle for: construye las filas de la tabla
function crearTablaDescuentos() {
  const precioEjemplo = 50;
  let filas = "";

  for (let i = 1; i <= 6; i++) {
    let porcentaje = 0;
    if (i >= 5) {
      porcentaje = 10;
    } else if (i >= 3) {
      porcentaje = 5;
    }
    const total = precioEjemplo * i * (1 - porcentaje / 100);
    filas += "<tr><td>" + i + "</td><td>" + porcentaje + " %</td><td>S/ " + total.toFixed(2) + "</td></tr>";
  }

  tablaDescuentos.innerHTML = filas;
}

// Evento click: revisa el cupón y lo guarda para el carrito
function aplicarCupon() {
  const texto = cupon.value.trim().toUpperCase();

  if (texto === "") {
    mensajeCupon.className = "mensaje error";
    mensajeCupon.textContent = "Escribe un código de cupón.";
    return;
  }

  // se usa el monto del carrito actual(0 si todavía no hay uno)
  let base = 0;
  const textoResumen = localStorage.getItem("resumenCarrito");
  if (textoResumen !== null) {
    base = JSON.parse(textoResumen).baseCupon;
  }
  const resultado = obtenerDescuentoCupon(texto, base);

  if (!resultado.existe) {
    mensajeCupon.className = "mensaje error";
    mensajeCupon.textContent = resultado.mensaje;
  } else if (resultado.valido) {
    localStorage.setItem("cupon", texto);
    mensajeCupon.className = "mensaje ok";
    mensajeCupon.textContent = resultado.mensaje + " Revisa tu carrito.";
  } else {
    localStorage.setItem("cupon", texto);
    mensajeCupon.className = "mensaje error";
    mensajeCupon.textContent = resultado.mensaje + " El cupón queda guardado para cuando llegues al monto.";
  }
}

crearTablaDescuentos();
btnCupon.addEventListener("click", aplicarCupon);
