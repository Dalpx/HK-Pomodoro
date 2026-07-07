const frases = [
    "To love a vast world, to see its wonders, and then to leave it behind... there is a certain beauty in that, is there not?",
    "Through sacrifice, Hallownest lasts eternal.",
    "No cost is too great..."
];

// Apuntamos al contenedor principal, que es el que se desvanecerá completo
const frasecont = document.getElementById('quoteContainer'); // Asegúrate de que este ID sea el de tu contenedor
const frasep = document.getElementById('quoteText');

let quoteindex = 0;
const timer2 = setInterval(changeQuote, 5000);

// Escuchamos el final de la transición en el CONTENEDOR
frasecont.addEventListener('transitionend', () => {
    // Si terminó de ocultarse (fade out completo)
    if (frasecont.classList.contains('hidden')) {
        // Cambiamos el texto justo cuando nadie lo ve
        frasep.textContent = frases[quoteindex];
        
        // Avanzamos al siguiente índice
        quoteindex = (quoteindex + 1) % frases.length;
        
        // Quitamos la clase para iniciar el fade in
        frasecont.classList.remove('hidden');
    }
});

function changeQuote() {
    // Iniciamos el fade out aplicando la clase al CONTENEDOR
    frasecont.classList.add('hidden');
}