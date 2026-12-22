/* =========================
   BENDORMA - app.js
   ========================= */

(function () {
  // --- WhatsApp (número real de la empresa, formato internacional sin + ni espacios) ---
  var WA_NUMBER = '523310641872';
  window.BENDORMA_WA_NUMBER = WA_NUMBER;
  var waMsg = encodeURIComponent('Hola BENDORMA, me gustaría recibir información.');
  var waFloat = document.getElementById('waFloat');
  if (waFloat) { waFloat.href = 'https://wa.me/' + WA_NUMBER + '?text=' + waMsg; }
  var waContactLink = document.getElementById('waContactLink');
  if (waContactLink) { waContactLink.href = 'https://wa.me/' + WA_NUMBER + '?text=' + waMsg; }

  // --- Carrito ---
  function getCart() {
    try { return JSON.parse(localStorage.getItem('bendorma_cart') || '[]'); } catch (e) { return []; }
  }
  function saveCart(cart) {
    try { localStorage.setItem('bendorma_cart', JSON.stringify(cart)); } catch (e) {}
  }
  function cartCount(cart) {
    cart = cart || getCart();
    var n = 0;
    for (var i = 0; i < cart.length; i++) n += (cart[i].qty || 0);
    return n;
  }
  function cartTotal(cart) {
    cart = cart || getCart();
    var t = 0;
    for (var i = 0; i < cart.length; i++) t += (Number(cart[i].precio) || 0) * (cart[i].qty || 0);
    return t;
  }
  function updateCartCountUI() {
    var el = document.getElementById('cartCount');
    if (!el) return;
    var n = cartCount();
    el.textContent = n;
    if (n > 0) el.classList.add('show'); else el.classList.remove('show');
  }
  function addToCart(productId, qty) {
    qty = Math.max(1, parseInt(qty, 10) || 1);
    var prod = (typeof productos !== 'undefined' ? productos : []).find(function (p) { return p.id === productId; });
    if (!prod) return false;
    var cart = getCart();
    var found = null;
    for (var i = 0; i < cart.length; i++) { if (cart[i].id === productId) { found = cart[i]; break; } }
    if (found) { found.qty += qty; }
    else { cart.push({ id: prod.id, nombre: prod.nombre, precio: prod.precio, img: prod.img, categoria: prod.categoria, qty: qty }); }
    saveCart(cart);
    updateCartCountUI();
    return true;
  }
  function removeFromCart(productId) {
    var cart = getCart().filter(function (it) { return it.id !== productId; });
    saveCart(cart);
    updateCartCountUI();
    return cart;
  }
  function setCartQty(productId, qty) {
    qty = parseInt(qty, 10) || 0;
    var cart = getCart();
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === productId) {
        if (qty <= 0) { cart.splice(i, 1); }
        else { cart[i].qty = qty; }
        break;
      }
    }
    saveCart(cart);
    updateCartCountUI();
    return cart;
  }
  window.BENDORMA = {
    getCart: getCart, saveCart: saveCart, addToCart: addToCart, removeFromCart: removeFromCart,
    setCartQty: setCartQty, cartCount: cartCount, cartTotal: cartTotal, updateCartCountUI: updateCartCountUI,
    formatPrecio: formatPrecio, categoriaLabel: categoriaLabel, WA_NUMBER: WA_NUMBER
  };
  updateCartCountUI();

  // --- Tema (oscuro/claro) ---
  var themeToggle = document.getElementById('themeToggle');
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeToggle) {
      var dark = theme === 'dark';
      themeToggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
      themeToggle.setAttribute('aria-label', dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
      themeToggle.setAttribute('title', dark ? 'Modo claro' : 'Modo oscuro');
    }
  }
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  if (!saved) { saved = 'dark'; }
  applyTheme(saved);
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  // --- Menú móvil ---
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // --- Prefill "Quiero cotizar" desde botones con data-interest ---
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-interest]');
    if (!a) return;
    var sel = document.getElementById('interes');
    if (sel) sel.value = a.getAttribute('data-interest');
  });

  // --- Formulario de contacto (envía por WhatsApp; REEMPLAZAR WA_NUMBER arriba con el número real) ---
  var form = document.getElementById('cotiza');
  var st = document.getElementById('status');
  if (form && st) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nombre = (form.nombre.value || '').trim();
      var correo = (form.correo.value || '').trim();
      if (!nombre || !/\S+@\S+\.\S+/.test(correo)) {
        st.textContent = 'Escribe tu nombre y un correo válido para continuar.';
        return;
      }
      var empresa = (form.empresa.value || '').trim();
      var tel = (form.tel.value || '').trim();
      var interes = (form.interes && form.interes.value) || 'General';
      var msg = (form.msg.value || '').trim();
      var texto = 'Hola BENDORMA, me gustaría cotizar.\n'
        + 'Nombre: ' + nombre + '\n'
        + (empresa ? 'Empresa: ' + empresa + '\n' : '')
        + 'Correo: ' + correo + '\n'
        + (tel ? 'Teléfono: ' + tel + '\n' : '')
        + 'Interés: ' + interes + '\n'
        + (msg ? 'Mensaje: ' + msg : '');
      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(texto);
      window.open(url, '_blank');
      st.textContent = 'Se abrió WhatsApp con tu solicitud. Si no se abrió, confirma el número de WhatsApp configurado en js/app.js.';
      form.reset();
    });
  }
})();

/* ================= SERVICIOS (referencia) ================= */
var servicios = [
  { nombre: "Consultoría y Asesoría Administrativa/Financiera", descripcion: "Asesoría administrativa, financiera, contable y corporativa para ordenar tu operación." },
  { nombre: "Desarrollo de Software y Soluciones de TI", descripcion: "Implementación de sistemas computacionales, programación y administración de tecnología." },
  { nombre: "Soporte Técnico", descripcion: "Diseño, reparación, mantenimiento y soporte de equipo electrónico, eléctrico, mecánico y de comunicación." },
  { nombre: "Publicidad y Estrategia Comercial", descripcion: "Publicidad, investigación de mercados y mercadotecnia para impulsar tu marca." }
];

/* ================= PRODUCTOS ================= */
var productos = [
  /* CÓMPUTO E INFORMÁTICA */
  { id:1,  nombre:"Bocina Bluetooth 20W",      precio:1200, categoria:"Computo",      img:"img/img1.jpg"},
  { id:2,  nombre:"Audífonos Inalámbricos",     precio:850,  categoria:"Computo",      img:"img/img2.webp"},
  { id:3,  nombre:"Micrófono USB",              precio:1500, categoria:"Computo",      img:"img/img3.webp"},
  { id:5,  nombre:"Barra de Sonido",            precio:3200, categoria:"Computo",      img:"img/img5.webp"},
  { id:9,  nombre:"Audífonos Gamer",            precio:1400, categoria:"Computo",      img:"img/img9.webp"},
  { id:10, nombre:"Micrófono Inalámbrico",      precio:2500, categoria:"Computo",      img:"img/img10.avif"},
  /* ELECTRÓNICA Y COMPONENTES */
  { id:21, nombre:"Arduino Kit Básico",         precio:1500, categoria:"Electronica",  img:"img/img21.webp"},
  { id:22, nombre:"Raspberry Pi 4",             precio:2200, categoria:"Electronica",  img:"img/img22.webp"},
  { id:23, nombre:"Sensor Movimiento PIR",      precio:180,  categoria:"Electronica",  img:"img/img23.jpg"},
  { id:24, nombre:"Kit Protoboard",             precio:350,  categoria:"Electronica",  img:"img/img24.webp"},
  { id:25, nombre:"Fuente 12V 5A",              precio:600,  categoria:"Electronica",  img:"img/img25.webp"},
  { id:27, nombre:"Control Remoto RF",          precio:250,  categoria:"Electronica",  img:"img/img27.jpg"},
  { id:28, nombre:"Display LCD 16x2",           precio:180,  categoria:"Electronica",  img:"img/img28.jpg"},
  { id:29, nombre:"Kit Soldadura",              precio:900,  categoria:"Electronica",  img:"img/img29.jpg"},
  { id:30, nombre:"Cables Jumper",              precio:150,  categoria:"Electronica",  img:"img/img30.webp"},
  /* ENERGÍA Y RESPALDO ELÉCTRICO */
  { id:11, nombre:"Regulador 1500W",            precio:900,  categoria:"Energia",      img:"img/img11.jpg"},
  { id:12, nombre:"No Break 1000VA",            precio:2300, categoria:"Energia",      img:"img/img12.jpeg"},
  { id:13, nombre:"Panel Solar 200W",           precio:4800, categoria:"Energia",      img:"img/img13.jpg"},
  { id:14, nombre:"Inversor Corriente",         precio:3200, categoria:"Energia",      img:"img/img14.jpg"},
  { id:15, nombre:"Batería 12V",                precio:2100, categoria:"Energia",      img:"img/img15.webp"},
  { id:16, nombre:"Extensión Industrial",       precio:450,  categoria:"Energia",      img:"img/img16.jpeg"},
  { id:17, nombre:"Multicontacto 6 Salidas",    precio:300,  categoria:"Energia",      img:"img/img17.webp"},
  { id:18, nombre:"Cargador Universal",         precio:550,  categoria:"Energia",      img:"img/img18.jpeg"},
  { id:19, nombre:"Power Bank 20000mAh",        precio:780,  categoria:"Energia",      img:"img/img19.jpg"},
  { id:20, nombre:"Lámpara LED Recargable",     precio:420,  categoria:"Energia",      img:"img/img20.webp"},
  /* EQUIPOS DE COMUNICACIÓN E INDUSTRIA */
  { id:4,  nombre:"Amplificador Mini",          precio:2100, categoria:"Comunicacion", img:"img/img4.webp"},
  { id:6,  nombre:"Subwoofer Activo",           precio:2800, categoria:"Comunicacion", img:"img/img6.jpg"},
  { id:7,  nombre:"Mezcladora DJ",              precio:4500, categoria:"Comunicacion", img:"img/img7.jpg"},
  { id:8,  nombre:"Bocina Profesional",         precio:3900, categoria:"Comunicacion", img:"img/img8.jpg"},
  { id:26, nombre:"Cámara Seguridad IP",        precio:1700, categoria:"Comunicacion", img:"img/img26.jpg"}
];

var filtros = { texto: "", categoria: "Todas" };

function categoriaLabel(cat) {
  var map = {
    "Computo": "Cómputo e Informática",
    "Electronica": "Electrónica y Componentes",
    "Energia": "Energía y Respaldo Eléctrico",
    "Comunicacion": "Comunicación e Industria"
  };
  return map[cat] || cat;
}

function formatPrecio(valor) {
  try { return Number(valor).toLocaleString('es-MX'); } catch (e) { return valor; }
}

function aplicarFiltros() {
  var resultado = productos.filter(function (prod) {
    var coincideTexto = prod.nombre.toLowerCase().indexOf((filtros.texto || '').toLowerCase()) !== -1;
    var coincideCategoria = filtros.categoria === "Todas" || prod.categoria === filtros.categoria;
    return coincideTexto && coincideCategoria;
  });
  renderProductos(resultado);
  actualizarContador(resultado.length);
}

function renderProductos(lista) {
  var cont = document.getElementById("listaProductos");
  if (!cont) return;
  cont.innerHTML = "";
  if (!lista.length) {
    cont.innerHTML = '<div class="empty" style="grid-column:1/-1">No se encontraron productos. Prueba con otra búsqueda o <a href="#contacto" data-interest="General">contáctanos</a> para cotizar.</div>';
    return;
  }
  lista.forEach(function (prod) {
    var card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML =
      '<img src="' + prod.img + '" alt="' + prod.nombre.replace(/"/g,'&quot;') + '" loading="lazy" style="cursor:pointer">' +
      '<div class="p-body">' +
        '<span class="badge">' + categoriaLabel(prod.categoria) + '</span>' +
        '<h4 style="cursor:pointer">' + prod.nombre + '</h4>' +
        '<p class="price">$' + formatPrecio(prod.precio) + ' MXN</p>' +
        '<div class="card-actions">' +
          '<button type="button" class="btn primary small js-add-cart">Agregar al carrito</button>' +
          '<button type="button" class="btn small js-buy-now">Comprar ahora</button>' +
        '</div>' +
        '<span class="hint" style="cursor:pointer">Ver detalles →</span>' +
      '</div>';
    card.querySelector('img').onclick = function () { verProducto(prod.id); };
    card.querySelector('h4').onclick = function () { verProducto(prod.id); };
    card.querySelector('.hint').onclick = function () { verProducto(prod.id); };
    card.querySelector('.js-add-cart').onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (window.BENDORMA && window.BENDORMA.addToCart(prod.id, 1)) {
        var b = e.currentTarget;
        var old = b.textContent;
        b.textContent = 'Agregado ✓';
        setTimeout(function(){ b.textContent = old; }, 1200);
      }
    };
    card.querySelector('.js-buy-now').onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (window.BENDORMA) { window.BENDORMA.addToCart(prod.id, 1); }
      window.location.href = 'pago.html';
    };
    cont.appendChild(card);
  });
}

function actualizarContador(cantidad) {
  var el = document.getElementById("contadorResultados");
  if (el) el.innerText = cantidad + " producto(s)";
}

function buscarProducto(valor) { filtros.texto = valor || ''; aplicarFiltros(); }
function filtrarCategoria(valor) { filtros.categoria = valor || 'Todas'; aplicarFiltros(); }
function verProducto(id) { window.location.href = 'producto.html?id=' + id; }

// Links del menú que filtran el catálogo
document.addEventListener('click', function (e) {
  var a = e.target.closest('[data-filter-categoria]');
  if (!a) return;
  var cat = a.getAttribute('data-filter-categoria') || 'Todas';
  var sel = document.getElementById('filtroCategoria');
  if (sel) { sel.value = cat; filtrarCategoria(cat); }
});

// Render inicial del catálogo (solo si existe el contenedor)
document.addEventListener('DOMContentLoaded', function () {
  if (document.getElementById('listaProductos')) aplicarFiltros();
});

