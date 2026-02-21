const API_URL = 'http://localhost:1234/api/itinerario/obtenerItinerarios';
const API_URL1 = 'http://localhost:1234/api/lugarItinerario/obtenerLugaresItinerario';
const API_URL_STATEI = 'http://localhost:1234/api/lugarItinerario/editarEstadoLugarItinerario';

// Función para obtener los itinerarios del usuario
async function fetchItineraryPlaces(id_Turista) {
    console.log("fetchItineraryPlaces llamada con idTurista:", id_Turista);
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_Turista })
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching favorite places:', error);
    }
}

async function fetchItineraryPlaces1(idPlan) {
    console.log("fetchItineraryPlaces llamada con idItinerario:", idPlan);
    try {
        const response = await fetch(API_URL1, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idPlan })
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching LugarItinerario places:', error);
    }
}

// Función para mostrar los lugares favoritos
// Función modificada para mostrar los lugares favoritos
async function displayFavorites() {
    
    setTimeout(async () => {
        const nombreUsuario = document.getElementById("nombreUsuario");

        console.log("Prueba de arcy 1: " + nombreUsuario)
        console.log("Prueba de arcy 2: " + nombreUsuario.dataset.idTurista)
        const itinerarios = await fetchItineraryPlaces(nombreUsuario.dataset.idTurista);
        const itinerariesContainer = document.getElementById('containerItinerarios');

        if (itinerarios && itinerarios.length > 0) {
            itinerariesContainer.innerHTML = ''; // Limpiar el contenedor

            // Usar forEach para obtener tanto el itinerario como su índice
            itinerarios.forEach(async (itinerario, index) => {
                console.log("Itinerario actual:", itinerario);
                const zeroItinerario = await fetchFirstPlaceOfItinerary(itinerario.ID);

                // Verifica si el itinerario está vacío
                if (!zeroItinerario || Object.keys(zeroItinerario).length === 0) {
                    console.log(`Itinerario vacío encontrado con ID: ${itinerario.ID}`);
                    const emptyItineraryCard = createEmptyItineraryCard(itinerario);
                    itinerariesContainer.innerHTML += emptyItineraryCard;
                    return;
                }

                var idPlace = zeroItinerario['ID MUSEO'];
                var stateMuseum = zeroItinerario['Estado Museo'];
                
                console.log(idPlace);

                // Obtener información del lugar utilizando el ID del lugar
                if(itinerario.Estado !=='F'){
                try {
                    const placeInfo = await getInfo(idPlace);
                    const itineraryCard = createItineraryCard(itinerario, index, placeInfo.name, placeInfo.photoUrls); // Pasar el nombre del lugar
                    itinerariesContainer.innerHTML += itineraryCard; // Agregar la tarjeta al contenedor
                } catch (error) {
                    console.error('Error obteniendo información del lugar:', error);
                }
            }
            });
        } else {
            itinerariesContainer.innerHTML = `
            <div class="no-favorites-message">
              <p data-i18n="no_plan_museums">No hay planes de visita creados aún.</p>
              <button data-i18n="add"onclick="location.href='/museums'">Ir a agregar</button>
            </div>
          `;
        }
    }, 250);
}



// Función para crear una tarjeta de itinerario
function createItineraryCard(itinerario, index, placeName, photoUrls) {
    let backgroundColor;
    let dynamicButtonHTML = '';
    let editButtonHTML = `<a onclick="crearCookieYedit(${index})" class="cardButton continue">Editar</a>`;
    let finishButtonHTML = `<a href="#" onclick="finalizeItinerary(${index})" class="cardButton finish">Finalizar</a>`;
    let deleteButtonHTML = getDeleteButtonHTML(itinerario.ID);

    switch (itinerario.Estado) {
        case 'F':
            backgroundColor = '#FFB49C'; // Rojo para finalizados
            editButtonHTML = `<a onclick="crearCookieYedit(${index})" class="cardButton continue flex-center">Ver</a>`; // Cambiar texto a "Ver"
            finishButtonHTML = ''; // No mostrar botón de finalizar
            break;
        case 'C':
            backgroundColor = '#C4DCAB'; // Verde para en curso
            dynamicButtonHTML = `<a onclick="crearCookieYRedirigir(${index}, 'Continuar')" id="dynamicButton-${index}" class="DinamicButton">Continuar</a>`;
            break;
        case 'N':
            backgroundColor = '#FFDF8F'; // Amarillo para nuevos
            dynamicButtonHTML = `<a onclick="crearCookieYRedirigir(${index}, 'Comenzar')" id="dynamicButton-${index}" class="DinamicButton">Comenzar</a>`;
            break;
        default:
            backgroundColor = '#FFFFFF'; // Color por defecto
    }

    const fechaFormateada = new Date(itinerario.fecha_Creacion).toLocaleDateString();

    // Construir elementos de imagen HTML para cada URL de foto
    let imagesHTML = '';
    const imageStyle = 'object-fit: cover; object-position: center;';
    if (photoUrls && photoUrls.length > 0) {
        // Usar la primera imagen como la imagen grande
        imagesHTML += `<img src="${photoUrls[0]}" alt="Imagen del lugar" class="cardImageLarge" style="${imageStyle}">`;

        // Usar las imágenes restantes como imágenes pequeñas
        imagesHTML += '<div class="cardImagesSmall">';
        for (let i = 1; i < photoUrls.length && i <= 2; i++) { // Limitar a 2 imágenes pequeñas
            imagesHTML += `<img src="${photoUrls[i]}" alt="Imagen del lugar ${i}" class="cardImageSmall" style="${imageStyle}">`;
        }
        imagesHTML += '</div>';
        // Usar las imágenes restantes como imágenes pequeñas 2
        imagesHTML += '<div class="cardImagesSmall2">';
        for (let i = 1; i < photoUrls.length && i <= 2; i++) { // Limitar a 2 imágenes pequeñas
            imagesHTML += `<img src="${photoUrls[i]}" alt="Imagen del lugar ${i}" class="cardImageSmall" style="${imageStyle}">`;
        }
        imagesHTML += '</div>';
    } else {
        // Si no hay URLs de fotos, usa una imagen predeterminada
        imagesHTML = `
            <img src="assets/icons/sin_foto.png" alt="Imagen grande" class="cardImageLarge">
            <div class="cardImagesSmall">
                <img src="assets/icons/sin_foto.png" alt="Imagen pequeña 1" class="cardImageSmall">
                <img src="assets/icons/sin_foto.png" alt="Imagen pequeña 2" class="cardImageSmall">
            </div>
            <div class="cardImagesSmall2">
                <img src="assets/icons/sin_foto.png" alt="Imagen pequeña 3" class="cardImageSmall">
                <img src="assets/icons/sin_foto.png" alt="Imagen pequeña 4" class="cardImageSmall">
            </div>
        `;
    }



    // Construcción del HTML de la tarjeta
    return `
    <div class="cardsAP" style="background-color: ${backgroundColor};">
        <div class="HeaderComplete">
            ${deleteButtonHTML}
            <div class="cardHeader">
                <span id="NombreItinerario-${index}" class="cardName" dataset-NomItim="${itinerario.ID}"><span class="boldTextUbication">${itinerario.Nombre}</span></span>

                <span class="cardDate">Creación: <span class="boldTextUbication">${fechaFormateada}</span></span>
                <div style="display: flex; align-items: center;">
                    <img src="assets/icons/ubicacionIcon.png" alt="Ubicación" class="cardLocationIcon">
                    <span class="cardLocation">Inicio: <span class="boldTextUbication">${placeName || 'Ubicación'}</span></span>
                </div>
            </div>
            <div class="contDinamic">
                ${dynamicButtonHTML}
            </div>
        </div>
        <div class="cardMain">
            <div class="cardImages">
                ${imagesHTML}
            </div>
            <div class="cardButtons">
                ${editButtonHTML}
                ${finishButtonHTML}
            </div>
        </div>
    </div>
    `;
}





// Evento al cargar el documento
document.addEventListener('DOMContentLoaded', async function () {
    console.log("DOMContentLoaded, inicializando pantalla de itinerarios");
    displayFavorites();
});

// Función para crear una cookie y redirigir (Boton editar)

async function crearCookieYRedirigir(index, buttonText) {
    const NomItim = document.getElementById(`NombreItinerario-${index}`);
    const ItID = NomItim.getAttribute("dataset-NomItim");

    if (buttonText === 'Comenzar') {
        await updateItineraryState(ItID);
    }

    // Continuar con la redirección
    document.cookie = "miDato=" + ItID + ";path=/";
    console.log("El Id itinerario es:", ItID);
    window.location.href = 'EnCurso';
}

// Función para crear una cookie y editar
function crearCookieYedit(index) {
    const NomItim = document.getElementById(`NombreItinerario-${index}`);
    const ItID = NomItim.getAttribute("dataset-NomItim");
    document.cookie = "miDato=" + ItID + ";path=/";
    console.log("El Id itinerario es:", ItID);
    window.location.href = 'editar_aventura';
}

function goToMuseums(itineraryId) {
    // (Opcional) guardar el itinerario activo
    localStorage.setItem("activeItinerary", itineraryId);

    // Redirigir
    window.location.href = "/museums";
}

// Función para actualizar el estado del itinerario
async function updateItineraryState(idItinerario) {
    try {
        const response = await fetch('http://localhost:1234/api/itinerario/editarEstadoItinerario', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_Itinerario: idItinerario, Estado: 'C' })
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        console.log(data.message);
    } catch (error) {
        console.error('Error updating itinerary state:', error);
    }
}

async function finalizeItineraryState(idPlan) {
    try {
        const response = await fetch('http://localhost:1234/api/itinerario/editarEstadoItinerario', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_Plan: idPlan, Estado: 'F' })
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        console.log(data.message);
    } catch (error) {
        console.error('Error finalizing itinerary state:', error);
    }
}


async function finalizeItinerary(index) {
    const NomItim = document.getElementById(`NombreItinerario-${index}`);
    const ItID = NomItim.getAttribute("dataset-NomItim");
    await finalizeItineraryState(ItID);
        const lugares = await fetchItineraryPlaces1(ItID);
        console.log("Lugares del itinerario finalizado:", lugares);
    // 3. Marcar como Omitidos los que no estén visitados
    if (Array.isArray(lugares)) {
        for (const lugar of lugares) {
            if (lugar["Estado Museo"] !== 'V') {
                await fetchStateOItinerary(lugar.ID);
            }
        }
    }
    // Aquí puedes agregar cualquier lógica adicional después de finalizar el itinerario
    displayFavorites();
}


async function deleteItinerary(idItinerario) {
    Swal.fire({
        title: '¿Estás seguro?',
        text: "¡No podrás revertir esto!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'No, cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            // El usuario confirmó la eliminación
            performDeletion(idItinerario);
        }
    });
}

async function performDeletion(idItinerario) {
    try {
        const response = await fetch('http://localhost:1234/api/itinerario/eliminarItinerario', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_Itinerario: idItinerario })
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        console.log(data.message);

        // Mostrar mensaje de éxito
        Swal.fire(
            'Eliminado!',
            'El itinerario ha sido eliminado.',
            'success'
        );

        // Recargar los itinerarios después de la eliminación
        displayFavorites();
    } catch (error) {
        console.error('Error deleting itinerary:', error);
        Swal.fire(
            'Error',
            'Hubo un problema al eliminar el itinerario.',
            'error'
        );
    }
}


async function fetchFirstPlaceOfItinerary(idPlan) {
    try {
        const response = await fetch('http://localhost:1234/api/lugarItinerario/obtenerLugaresItinerario', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idPlan })
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const lugares = await response.json();
        return lugares.find(lugar => lugar['Posición en itinerario'] === 0);
    } catch (error) {
        console.error('Error fetching first place of itinerary:', error);
    }
}


async function getInfo(placeId) {
    console.log("getInfo llamada con place:", placeId);

    const { Place } = await google.maps.importLibrary('places');
    const place = new Place({ id: placeId, requestedLanguage: 'es' });
    await place.fetchFields({
      fields: [
        'displayName',
        'formattedAddress',
        'rating',
        'regularOpeningHours',
        'internationalPhoneNumber',
        'reviews',
        'photos',
        'types'
      ]
    });
    const imgWidth = 1000;
    const imgHeight = 1000;
    const photoUrls = place.photos
      ? place.photos.map(photo =>
          photo.getURI({ maxHeight: imgHeight, maxWidth: imgWidth })
        )
      : null;
    return {
      name: place.displayName,
      type: place.types,
      placeID: place.id,
      address: place.formattedAddress,
      rating: place.rating,
      opening_hours: place.regularOpeningHours?.weekdayText || null,
      phone_number: place.internationalPhoneNumber || place.nationalPhoneNumber,
      reviews: place.reviews?.length ? place.reviews : null,
      photoUrls,
      type: place.types
    };
  }

async function fetchStateOItinerary(idPlanMuseo){
    try{
        const response =await fetch(API_URL_STATEI,{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body: JSON.stringify({
                id_Plan_Museo: idPlanMuseo,
                Estado: 'O'})
        });
        if(!response.ok)throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    }catch(error){
        console.error('Error fetching LugarItinerario:', error);
    }
}

function createEmptyItineraryCard(itinerario) {
    console.log(itinerario.fecha_Creacion,itinerario.ID)
    let deleteButtonHTML = getDeleteButtonHTML(itinerario.ID);
    // Aquí puedes personalizar el aspecto de la tarjeta para un itinerario vacío
    return `
    <div class="cardsAP" style="background-color: #C0CBCD;">
        <div class="itinerary-content" style="flex:1;">    
            <div class="cardHeader">
                ${deleteButtonHTML}
                <span class="cardName">${itinerario.Nombre}</span>
                <span class="cardDate">Creación: ${new Date(itinerario.fecha_Creacion).toLocaleDateString()}</span>
            </div>
            <div class="cardMain">
                <div class="boldTextUbication ">Este plan de visita está vacío.</div>
            </div>
        </div>
        <div class="add-place-btn" style="width:30px; height:30px; border-radius:50%; background-color:#FFDF8F; display:flex; justify-content:center; align-items:center; cursor:pointer;" onclick="goToMuseums('${itinerario.ID}')">
            <img src="assets/icons/agregarIcon2.png" style="width:30px; height:30px;" alt="Agregar">
        </div>
        
    </div>
    `;
}

function getDeleteButtonHTML(idItinerario) {
    return `<img src="assets/icons/eliminarIcon.png" alt="Eliminar" class="deleteIcon" onclick="deleteItinerary('${idItinerario}')">`;
}