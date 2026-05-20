async function checkweather(villes) {
    const apikey = "357c6d10a1f2d401a2f9e6ea5343e2e1";
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${villes}&appid=${apikey}&units=metric`;
    try {
        const reponse = await fetch(url);
        if (reponse.status === 404) {
            afficherErreur(" Ville introuvable !");
            return;
        }
        const data = await reponse.json();

        const container = document.querySelector('#cards-container');
        const cartesExistantes = container.querySelectorAll('.carte h3');
        for (let h3 of cartesExistantes) {
            if (h3.textContent.toLowerCase() === data.name.toLowerCase()) {
                afficherErreur(" Cette ville est déjà dans le tableau !");
                return;
            }
        }
        afficherErreur("");
        ajouternouvellecart(data.name, data.main.temp, data.weather[0].icon);
        sauvegarderVilles(); 
    } catch (error) {
        afficherErreur(" Erreur de connexion. Vérifiez votre internet !");
        console.error("Error fetching data:", error);
    }
}

function afficherErreur(message) {
    let erreurDiv = document.querySelector('#error-message');
    if (!erreurDiv) {
        erreurDiv = document.createElement('div');
        erreurDiv.id = 'error-message';
        erreurDiv.style.cssText = `
            color: #660303;
            font-size: 20px;
            margin-top: 8px;
            text-align: center;
            min-height: 20px;
            transition: opacity 0.3s;
            width: 100%;
            display: block;
            clear: both;
        `;
        const searchWrapper = document.querySelector('#sou').closest('div')
                           || document.querySelector('#sou').parentNode;
        searchWrapper.insertAdjacentElement('afterend', erreurDiv);
    }
    erreurDiv.textContent = message;

    if (message !== "") {
        setTimeout(() => {
            erreurDiv.textContent = "";
        }, 3000);
    }
}

const sou = document.querySelector('#sou');
const searchinput = document.querySelector('#searchinput');
let carteDragee = null;


function sauvegarderVilles() {
    const cartes = [...document.querySelectorAll('.carte h3')];
    const villes = cartes.map(h3 => h3.textContent);
    sessionStorage.setItem('villes', JSON.stringify(villes));
}
document.addEventListener('DOMContentLoaded', () => {
    const sauvegarde = sessionStorage.getItem('villes');
    if (sauvegarde) {
        const villes = JSON.parse(sauvegarde);
        villes.forEach(ville => checkweather(ville));
    }
});

function ajouternouvellecart(name, temp, icon) {
    const container = document.querySelector('#cards-container');
    if (!container) {
        console.error("id='cards-container' non trouvé !");
        return;
    }
    const currentCards = container.querySelectorAll('.carte');
    if (currentCards.length >= 3) {
        currentCards[0].remove();
    }
    const carte = document.createElement('div');
    carte.className = 'carte';
    carte.setAttribute('draggable', 'true');
    carte.innerHTML = `
        <button class="delete-btn" style="float: right; background: none; border: none; color: #ff4d4d; font-weight: bold; cursor: pointer; font-size: 16px;">X</button>
        <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="weather-icon">
        <h3>${name}</h3>
        <p style="font-size: 20px; font-weight: bold;">${Math.round(temp)}°C</p>
    `;
    container.append(carte);

    const deleteBtn = carte.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', function() {
        carte.remove();
        sauvegarderVilles(); 
    });

    const activerDragDrop = (carte) => {
        carte.addEventListener('dragstart', function() {
            carteDragee = carte;
            setTimeout(() => carte.style.opacity = '0.4', 0);
        });
        carte.addEventListener('dragend', function() {
            carte.style.opacity = '1';
            carteDragee = null;
        });
        carte.addEventListener('dragover', function(event) {
            event.preventDefault();
            carte.style.border = '2px dashed #fff';
        });
        carte.addEventListener('dragleave', function() {
            carte.style.border = 'none';
        });
        carte.addEventListener('drop', function(event) {
            event.preventDefault();
            carte.style.border = 'none';
            if (carteDragee && carteDragee !== carte) {
                const container = document.querySelector('#cards-container');
                const cartes = [...container.querySelectorAll('.carte')];
                const indexDragee = cartes.indexOf(carteDragee);
                const indexCible = cartes.indexOf(carte);
                if (indexDragee < indexCible) {
                    container.insertBefore(carteDragee, carte.nextSibling);
                } else {
                    container.insertBefore(carteDragee, carte);
                }
                sauvegarderVilles(); 
            }
        });
    };
    activerDragDrop(carte);
}

sou.addEventListener('click', function() {
    sou.classList.add('btn-animate');
    setTimeout(() => sou.classList.remove('btn-animate'), 400);
    const nomville = searchinput.value.trim();
    if (nomville !== "") {
        checkweather(nomville);
        searchinput.value = "";
    } else {
        afficherErreur("Tu n'as rien écrit ! Entrer le nom d'une ville.");
    }
});

searchinput.addEventListener('keydown', function(event) {
    if (event.key === 'Enter') {
        const nomville = searchinput.value.trim();
        if (nomville !== "") {
            checkweather(nomville);
            searchinput.value = "";
        } else {
            afficherErreur(" Tu n'as rien écrit ! Entrer le nom d'une ville.");
            setTimeout(() => {
                searchinput.placeholder = "Entrer le nom de la ville";
            }, 2000);
        }
    }
});