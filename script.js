const canvas = document.getElementById('sakuraCanvas');
const ctx = canvas.getContext('2d');

// Ajustar canvas al tamaño de la ventana
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- CONFIGURACIÓN DE FECHAS (IGUAL QUE ANTES) ---
const fechaInicioRelacion = new Date('2022-11-15T00:00:00'); // Ajusta tu fecha
const fechaEncuentro = new Date('2027-03-15T00:00:00'); // Ajusta tu fecha viaje

// --- MOTOR DE FRASES LENTO ---
const frasesMezcladas = [
    "Eres mi sol en días nublados", "3 años, 4 meses y cada segundo cuenta...",
    "El rojo de este árbol es la pasión que siento por ti", "Nuestro amor es más fuerte que la distancia",
    "Cada hoja que cae es un 'te amo'", "Eres mi hogar, sin importar dónde estés",
    "Contando los latidos hasta volver a abrazarte", "Mi morado favorito es el de tus ojos al verme"
    // Añade tus miles de frases aquí...
].sort(() => Math.random() - 0.5);

let indiceFrase = 0;
function rotarFrase() {
    const pFrase = document.getElementById('fraseAmor');
    pFrase.style.opacity = 0; // Desvanecer
    
    setTimeout(() => {
        pFrase.innerText = frasesMezcladas[indiceFrase];
        pFrase.style.opacity = 1; // Aparecer
        indiceFrase = (indiceFrase + 1) % frasesMezcladas.length;
    }, 500); // Medio segundo para cambiar
}
// Cambio lento: cada 8 segundos para que dé tiempo a leer
setInterval(rotarFrase, 8000); 
rotarFrase(); // Mostrar la primera de inmediato

// --- CRONÓMETROS (IGUAL QUE ANTES) ---
function actualizarRelojes() {
    const ahora = new Date();
    const diffJuntos = ahora - fechaInicioRelacion;
    document.getElementById('tiempoJuntos').innerText = formatTime(diffJuntos);

    const diffEspera = fechaEncuentro - ahora;
    if (diffEspera > 0) {
        document.getElementById('cuentaRegresiva').innerText = formatTime(diffEspera);
    } else {
        document.getElementById('cuentaRegresiva').innerText = "¡LLEGÓ EL DÍA! ❤️";
    }
}

function formatTime(ms) {
    const totalSegundos = Math.floor(ms / 1000);
    const dias = Math.floor(totalSegundos / (3600 * 24));
    const horas = Math.floor((totalSegundos % (3600 * 24)) / 3600);
    const minutos = Math.floor((totalSegundos % 3600) / 60);
    const segundos = totalSegundos % 60;
    return `${dias}d ${horas}h ${minutos}m ${segundos}s`;
}
setInterval(actualizarRelojes, 1000);

// --- ANIMACIÓN DEL SAKURA FRONDOSO Y CAÍDA ---

const coloresHojas = ['#d90429', '#ef233c', '#7209b7', '#560bad']; // Rojos y Morados
const petalos = [];
const numeroPetalos = 150; // Cuántos caen a la vez
let ramasCargadas = false;

class Petalo {
    constructor(x, y, fixed = false) {
        this.x = x;
        this.y = y;
        this.fixed = fixed; // Si está pegado al árbol o cae
        this.size = Math.random() * 5 + 2;
        this.color = coloresHojas[Math.floor(Math.random() * coloresHojas.length)];
        this.speedX = Math.random() * 1 - 0.5; // Viento suave
        this.speedY = Math.random() * 1 + 0.5; // Caída
        this.angle = Math.random() * Math.PI * 2;
        this.spin = Math.random() * 0.02 - 0.01;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.fillStyle = this.color;
        // Dibujar un corazón simple
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-this.size, -this.size, -this.size * 2, this.size / 2, 0, this.size * 2);
        ctx.bezierCurveTo(this.size * 2, this.size / 2, this.size, -this.size, 0, 0);
        ctx.fill();
        ctx.restore();
    }

    update() {
        if (!this.fixed) {
            this.y += this.speedY;
            this.x += this.speedX + Math.sin(this.angle) * 0.5; // Oscilación
            this.angle += this.spin;

            // Reiniciar pétalo si sale de la pantalla
            if (this.y > canvas.height) {
                this.y = -10;
                this.x = Math.random() * canvas.width;
            }
        }
    }
}

// Dibujar el tronco (Rosa Sakura)
function dibujarTronco(startX, startY, len, angle, branchWidth) {
    ctx.beginPath();
    ctx.save();
    ctx.strokeStyle = "#ffb3c1"; // Rosa suave para el tronco
    ctx.lineWidth = branchWidth;
    ctx.translate(startX, startY);
    ctx.rotate(angle * Math.PI / 180);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -len);
    ctx.stroke();

    // Crear Frondosidad si no está cargada
    if (len < 15 && !ramasCargadas) {
        for (let i = 0; i < 15; i++) { // Muchas hojas por punta
            // Hojas fijas en el árbol
            const fixedLeaf = new Petalo(
                startX + Math.random() * 30 - 15, 
                startY - len + Math.random() * 30 - 15, 
                true
            );
            petalos.push(fixedLeaf);
        }
    }

    if (len < 10) {
        ctx.restore();
        return;
    }

    // Recursión para ramas
    dibujarTronco(0, -len, len * 0.75, angle - 20, branchWidth * 0.8);
    dibujarTronco(0, -len, len * 0.75, angle + 20, branchWidth * 0.8);
    ctx.restore();
}

// Inicializar pétalos que caen
for (let i = 0; i < numeroPetalos; i++) {
    petalos.push(new Petalo(Math.random() * canvas.width, Math.random() * canvas.height, false));
}

// Bucle de animación principal
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Limpiar fondo oscurecido por CSS

    // 1. Dibujar el tronco
    dibujarTronco(canvas.width / 2, canvas.height * 0.85, 140, 0, 18);
    ramasCargadas = true; // Solo cargamos hojas fijas una vez

    // 2. Dibujar y Actualizar Pétalos (fijos y cayendo)
    petalos.forEach(petalo => {
        petalo.update();
        petalo.draw();
    });

    requestAnimationFrame(animate);
}

// Iniciar todo
animate();
actualizarRelojes();