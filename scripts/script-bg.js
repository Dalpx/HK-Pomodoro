
const fondos = [
    "greenpath.jpg",
    "queengarden.jpg",
    "nailsmith.jpg", 
    "whitepalace.jpg"
];
const appBackground = document.querySelector('.app-background');
const timer = setInterval(changeBg, 5000);
let bgindex = 0;

appBackground.addEventListener("transitionend", () =>{
    if (appBackground.classList.contains('hidden')) {
        
        // 1. Cambiamos la imagen mientras nadie la ve
        let name = fondos[bgindex];
        appBackground.style.setProperty('--bg-image', `url('../assets/${name}')`);
        
        // 2. Preparamos el índice para el próximo cambio
        bgindex = (bgindex + 1) % fondos.length;
        
        // 3. Le quitamos la clase para que vuelva a aparecer suavemente
        appBackground.classList.remove('hidden');
    }
});


function changeBg() {
    if (!appBackground) return;

    let name = fondos[bgindex];
    appBackground.classList.add('hidden')
    
};


