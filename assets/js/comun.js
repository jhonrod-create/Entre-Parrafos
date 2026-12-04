/* FUNCIONES COMPARTIDAS: se usan en carrito y promociones */

// Revisa un cupón y devuelve un objeto con el resultado
function obtenerDescuentoCupon(codigo, base) {
  const resultado = { existe: false, valido: false, porcentaje: 0, mensaje: "" };

  if (codigo === "") {
    resultado.mensaje = "No hay ningún cupón aplicado.";
    return resultado;
  }

  if (codigo === "LECTOR10") {
    resultado.existe = true;
    resultado.valido = true;
    resultado.porcentaje = 10;
    resultado.mensaje = "Cupón LECTOR10 aplicado: 10 % de descuento.";
  } else if (codigo === "VINO15") {
    resultado.existe = true;
    if (base >= 100) {
      resultado.valido = true;
      resultado.porcentaje = 15;
      resultado.mensaje = "Cupón VINO15 aplicado: 15 % de descuento.";
    } else {
      resultado.mensaje = "VINO15 requiere una compra mínima de S/ 100.00.";
    }
  } else {
    resultado.mensaje = "El cupón \"" + codigo + "\" no es válido.";
  }

  return resultado;
}


/* Funciones del carrito:
   El carrito es una lista(arreglo) de libros guardada en
   localStorage. Cada libro es un objeto con:
   titulo, precio, img, formato y cantidad. */

// Lee el carrito guardado (devuelve una lista vacía si no hay nada)
function leerCarrito() {
  const texto = localStorage.getItem("carrito");
  if (texto === null) {
    return [];
  }
  try {
    return JSON.parse(texto);
  } catch (error) {
    return [];
  }
}

// Guarda el carrito completo
function guardarCarrito(lista) {
  localStorage.setItem("carrito", JSON.stringify(lista));
}

// Agrega un libro. Si ya existe con el mismo formato, suma la cantidad.

function agregarProducto(titulo, precio, img, tipoFormato, cant) {
  const carrito = leerCarrito();
  let posicion = -1;

  for (let i = 0; i < carrito.length; i++) {
    if (carrito[i].titulo === titulo && carrito[i].formato === tipoFormato) {
      posicion = i;
    }
  }

  if (posicion >= 0) {
    const nuevaCantidad = carrito[posicion].cantidad + cant;
    if (nuevaCantidad > 20) {
      return { ok: false, mensaje: "Máximo 20 unidades por libro. Ya tienes " + carrito[posicion].cantidad + " en el carrito." };
    }
    carrito[posicion].cantidad = nuevaCantidad;
  } else {
    carrito.push({ titulo: titulo, precio: precio, img: img, formato: tipoFormato, cantidad: cant });
  }

  guardarCarrito(carrito);
  actualizarContador();
  return { ok: true, mensaje: "\"" + titulo + "\" se agregó al carrito." };
}

// Muestra en el menú cuántos libros hay en el carrito

function actualizarContador() {
  const contador = document.getElementById("contadorCarrito");
  if (contador === null) {
    return;
  }
  const carrito = leerCarrito();
  let totalLibros = 0;
  for (let i = 0; i < carrito.length; i++) {
    totalLibros += carrito[i].cantidad;
  }
  contador.textContent = totalLibros > 0 ? totalLibros : "";
}

actualizarContador();
