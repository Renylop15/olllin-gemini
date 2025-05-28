
console.log("iniciandodespli");

//FETCH************************************************************************** *//
// Define la URL de la API para obtener lugares favoritos
const API_URL = 'http://localhost:1234/api/lugar/';
const API_URL1 = 'http://localhost:1234/api/itinerario/obtenerItinerarios';
const API_URL_CREAR_LUGAR_ITINERARIO = 'http://localhost:1234/api/lugarItinerario/crearLugarItinerario';

// Función para obtener los lugares favoritos del usuario
async function fetchPlaces() {
    //console.log("fetchFavoritePlaces llamada con idTurista:", idTurista);
    try {
        const response = await fetch(API_URL, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching places:', error);
    }
}

async function addPlaceToItinerary(idPlan, idMuseo, NomLugar) {
    console.log(idPlan);
    console.log(idMuseo);
    console.log(NomLugar);
    try {
        const response = await fetch(API_URL_CREAR_LUGAR_ITINERARIO, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id_Museo: idMuseo,
                Nombre: NomLugar,
                id_Plan: idPlan,
                MetodoTransporte: "DRIVING"
            })
        });

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const responseData = await response.json();
        console.log('Lugar añadido al itinerario:', responseData);

    } catch (error) {
        console.error('Error al añadir lugar al itinerario:', error);
    }
}

async function fetchItineraryPlaces(id_Turista) {
    console.log("fetchItineraryPlaces llamada con idTurista:", id_Turista);
    try {
        const response = await fetch(API_URL1, {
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

function addFavorite(idMuseo, NomLugar, idTurista) {
  console.log(idMuseo, NomLugar, idTurista)
    fetch('http://localhost:1234/api/lugarFavorito/crearLugarFavorito', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            id_Museo: idMuseo,
            Nombre: NomLugar,
            id_Turista: idTurista
        })
    })
    .then(response => response.json())
    .then(data => {
        console.log('Lugar agregado a favoritos:', data);
  
        Swal.fire({
            title: "Agregado!",
            text: "El lugar ha sido agregado a Favoritos",
            icon: "success"
        }).then(() => {
            window.location.reload();
        });
    })
    .catch(error => {
        console.error('Error al agregar lugar a favoritos:', error);
    });
  }

  function addVisit(idMuseo, NomLugar, idTurista) {
      console.log(idMuseo, NomLugar, idTurista)
    fetch('http://localhost:1234/api/lugarVisitado/crearLugarVisitado', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            id_Museo: idMuseo,
            Nombre: NomLugar,
            id_Turista: idTurista
        })
    })
    .then(response => response.json())
    .then(data => {
        console.log('Lugar agregado a visitados:', data);
  
        Swal.fire({
            title: "Agregado!",
            text: "El lugar ha sido agregado a Visitados",
            icon: "success"
        }).then(() => {
            window.location.reload();
        });
    })
    .catch(error => {
        console.error('Error al agregar lugar a visitados:', error);
    });
  }

function removeFavorite(idLugar, idTurista) {
  fetch('http://localhost:1234/api/lugarFavorito/eliminarLugarFavorito', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
          id_Lugar: idLugar,
          id_Turista: idTurista
      })
  })
  .then(response => response.json())
  .then(data => {
      console.log('Lugar eliminado de favoritos:', data);

      Swal.fire({
          title: "¡Eliminado!",
          text: "El lugar ha sido borrado de Favoritos",
          icon: "success"
      }).then(() => {
          window.location.reload();
      });
  })
  .catch(error => {
      console.error('Error al eliminar lugar de favoritos:', error);
  });
}

//FETCH************************************************************************** *//

// Función para obtener la información de un lugar sin utilizar el mapa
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

  async function getInfoByName(name) {
    const { Place } = await google.maps.importLibrary('places');
    // Solo pedimos el place_id para no sobrecargar la llamada
    const results = await Place.searchByText({
      textQuery: name,
      fields: ['place_id']
    });
    if (!results.length) throw new Error('NoPlaceFound');
    // Reusa getInfo para cargar el resto de campos
    return getInfo(results[0].place_id);
  }
  

  function createMuseumCard(placeInfo) {
    // Parse JSON if necessary
    if (typeof placeInfo === 'string') {
        try {
            placeInfo = JSON.parse(placeInfo);
        } catch (error) {
            console.error('Error parsing placeInfo:', error);
            return '';
        }
    }

    // Check for valid object
    if (!placeInfo || typeof placeInfo !== 'object') {
        console.error('placeInfo is not a valid object:', placeInfo);
        return '';
    }

    // Check and round rating
    const rating = typeof placeInfo.rating === 'number' ? Math.round(placeInfo.rating * 2) / 2 : 0;
    const starsHtml = generateStars(rating);

    // Generar el HTML para los detalles del horario de manera dinámica.
    let horariosDetallesHtml = placeInfo.opening_hours ? placeInfo.opening_hours.map((dayHours, index) => {
      // Asume que dayHours sigue el formato "Día de la semana: Horario", p.ej. "Lunes: 9:00 AM - 5:00 PM"
      let dayName = dayHours.split(':')[0].toLowerCase(); // Esto tomará "Lunes" y lo convertirá en "lunes"
      return `<div class="${dayName}" id="${dayName}">${dayHours}</div>`;
  }).join('') : '<div>Horario no especificado</div>';

  // El HTML para la sección de detalles de horario.
  const horarioHtml = `
      <div class="horario-detalles">
          <div class="horario-text" id="horario-text">${placeInfo.opening_hours ? 'Abierto hasta las 10:00 p.m.' : 'Horario no disponible'}</div>
          <!-- Arreglo que muestra detalles del horario de apertura del lugar -->
          <div class="weekend-text" style="display: none;">
              ${horariosDetallesHtml}
          </div>
      </div>
  `;
  
    // HTML generation adjusted to your div structure
    const card = `
    <div class="favorite-card">
    <div class="body-details">
    <div class="img-referente" id="img-referente" style="align-items: center;">
    <img src="${placeInfo.photoUrls ? placeInfo.photoUrls[0] : 'assets/icons/Lugarejemplo.PNG'}" 
     width="64px" 
     height="64px"
     style="margin: 0px 4px; 
            border-radius: 10px;
            border: 1px solid #ccc"
    > 
            <div class="place-info">
            <div class="info-add">
                <img src="assets/icons/promocionNegroIcon.png" width="15px" height="15px" style="margin:0px 4px;">
                <div class="info-name" id="info-name" data-placeid="${placeInfo.placeID}">${placeInfo.name || 'Nombre no especificado'}</div>
            </div>
        </div>
        </div>
            <div class="details-score">
                <div id="stars-container">
                    ${starsHtml}
                </div>
                <div class="score-number" id="score-number">${rating}/5</div>
            </div>
            <div class="details-domicilio">
                <img src="assets/icons/ubicacionIcon.png" width="15px" height="15px" style="margin:0px 4px;">
                <div class="domicilio-text" id="details-domicilio">${placeInfo.address}</div>
            </div>
            <div class="details-horario">
                <img src="assets/icons/reloj2.png" width="15px" height="15px" style="margin:0px 4px;">
                ${horarioHtml}
            </div>
            <div class="details-phone">
                <img src="assets/icons/telefonoIcon.png" width="15px" height="15px" style="margin:0px 4px;">
                <div class="phone-text" id="phone-text">${placeInfo.phone || 'No posee'}</div>
            </div>
            <div class="details-site">
                <img src="assets/icons/sitioIcono.png" width="15px" height="15px" style="margin:0px 4px;">
                <div class="site-text" id="site-text">${placeInfo.website || 'Sin sitio web'}</div>
            </div>
        </div>
        <div class="body-button-right"  style="margin-left: 15px;">
          <div class="ckeck-icon" style="align-items: flex;">
            <img src="assets/icons/origenIcon.png" id= "agreIti" width="40px" height="40px" style="margin:0px 4px;">
          </div>
        </div>
        <div class="body-button-right" style="margin-left: 15px;">
            <div class="favorite-icon" style="align-items: center;">
                <img src="assets/icons/agregarAItinerario.png" id="tuBotonAgregar" width="35px" height="35px" style="margin:0px 4px;">
            </div>
        </div>
        <div class="body-button-right" style="margin-left: 15px;">
            <div class="favorite-icon" style="align-items: center;">
                <img src="assets/icons/favoritosCoral.png" id="tuBotonFavoritos" width="35px" height="35px" style="margin:0px 4px;">
            </div>
        </div>
        <div class="body-button-right" style="margin-left: 15px;">
            <div class="favorite-icon" style="align-items: center;">
                <img src="assets/icons/checkedRosa.png" id="tuBotonVisitados" width="35px" height="35px" style="margin:0px 4px;">
            </div>
        </div>
    </div>
    `;

    return card;
}

function generateStars(rating) {
    let starsHtml = '';
    for (let i = 0; i < 5; i++) {
        starsHtml += `<span class="star" style="color: gold;">${i < rating ? '&#9733;' : '&#9734;'}</span>`;
    }
    return starsHtml;
}

/* dentro de esta funcion se imprimen todos los museos
async function displayFavorites() {
    const favoritePlaces = await fetchPlaces();
    const museumContainer = document.getElementById('museodes');
    museumContainer.innerHTML = '';
  
    for (const place of favoritePlaces) {
      let placeInfo = null;
      const storedId   = place["ID MUSEO"];
      const storedName = place["NombreMuseo"];
  
      // 1) Intento con el placeId de la BD
      try {
        placeInfo = await getInfo(storedId);
      } catch (e) {
        // 2) Si no existe el ID, caigo a buscar por nombre
        if (e.message.includes('NOT_FOUND')) {
          try {
            placeInfo = await getInfoByName(storedName);
          } catch (e2) {
            // 3) Si tampoco hay resultados por nombre, lo ignoramos
            console.warn(`No se encontró info para "${storedName}", lo ignoramos.`);
            continue;
          }
        } else {
          // Otros errores (red, quota, etc.) también los ignoramos para no romper el bucle
          console.error(`Error inesperado en getInfo(${storedId}):`, e);
          continue;
        }
      }
      museumContainer.innerHTML += createMuseumCard(placeInfo);
    }
}*/
async function displayFavorites(maxMuseos = Infinity) {
    const favoritePlaces = await fetchPlaces();
    const museumContainer = document.getElementById('museodes');
    museumContainer.innerHTML = '';
  
    let count = 0;
  
    for (const place of favoritePlaces) {
      if (count >= maxMuseos) break;
  
      let placeInfo = null;
      const storedId = place["ID MUSEO"];
      const storedName = place["NombreMuseo"];
  
      try {
        placeInfo = await getInfo(storedId);
      } catch (e) {
        if (e.message.includes('NOT_FOUND')) {
          try {
            placeInfo = await getInfoByName(storedName);
          } catch (e2) {
            console.warn(`No se encontró info para "${storedName}", lo ignoramos.`);
            continue;
          }
        } else {
          console.error(`Error inesperado en getInfo(${storedId}):`, e);
          continue;
        }
      }
  
      museumContainer.innerHTML += createMuseumCard(placeInfo);
      count++;
    }
  }  
    
  

async function displayIninerary() {
    setTimeout(async () => {
        const nombreUsuario = document.getElementById("nombreUsuario");
        const idTurista = nombreUsuario.getAttribute('data-id-turista');
        const itinerarios = await fetchItineraryPlaces(idTurista);
        const itinerariesContainer = document.getElementById('itinerariosDisponibles');

        // Filtrar los itinerarios que no tienen estado "F"
        const itinerariosFiltrados = itinerarios.filter(itinerario => itinerario.Estado !== 'F');

        if (itinerariosFiltrados && itinerariosFiltrados.length > 0) {
            itinerariesContainer.innerHTML = itinerariosFiltrados.map(createItineraryList).join('');
        } else {
            itinerariesContainer.innerHTML = '<div>No hay itinerarios disponibles.</div>';
        }
    }, 250);
}

function createItineraryList(itinerario, index) {
    return `
        <li>
            <button id="itinerarioID-${index}" class="dropdown-item" data-id-itinerario="${itinerario.ID}" data-nombre-itinerario="${itinerario.Nombre}">
                <img src="assets/icons/agregarIcon2.png" width="24px" height="24px">
                ${itinerario.Nombre}
            </button>
        </li>
    `;
}

function showDone(nombreLugar, NombreItinerario) {
    Swal.fire({
        icon: "success",
        title: `¡Se ha agregado ${nombreLugar} a tu aventura ${NombreItinerario}!`, 
        showConfirmButton: false,
        timer: 1500,
    });
}

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('museodes'); // Asegúrate de usar el ID real de tu contenedor

  container.addEventListener('click', function(event) {
      if (event.target.id === 'tuBotonAgregar') {
          //const idTurista = document.getElementById("nombreUsuario").getAttribute('data-id-turista');
          const idMuseo = event.target.closest('.favorite-card').querySelector('.info-name').getAttribute('data-placeid');
          const nombreMuseo=event.target.closest('.favorite-card').querySelector('.info-name').textContent.trim();
            var modal = new bootstrap.Modal(document.getElementById('nuevaAventuraModal'));
            modal.show();
        displayIninerary();
            document.getElementById('itinerariosDisponibles').addEventListener('click', async (event) => {
        if (event.target && event.target.matches("button.dropdown-item")) {
            // Extraer el índice del ID del botón
            const buttonId = event.target.id;
            const index = buttonId.split('-')[1];
            const itinerarioButton = document.getElementById(`itinerarioID-${index}`);

            if (itinerarioButton) {
                const idPlan = itinerarioButton.getAttribute('data-id-itinerario');
                const nombreItinerario = itinerarioButton.getAttribute('data-nombre-itinerario');
                console.log(idPlan, idMuseo, nombreMuseo)
                
                await addPlaceToItinerary(idPlan, idMuseo, nombreMuseo);
                showDone(nombreMuseo, nombreItinerario);
                modal.hide();
            }
        }
        

    });
    document.querySelector('.create-adventure-link').addEventListener('click', function() {
        var modal = new bootstrap.Modal(document.getElementById('newPlanModal'));
        modal.show();
        document.getElementById('formNuevaAventura').addEventListener('submit', async (e) => {
        e.preventDefault();

        // Obtener el valor del itinerario y el id del turista
        const nombreItinerario = document.getElementById('nombreItinerario').value;
        const nombreUsuario = document.getElementById("nombreUsuario");
        const idTurista = nombreUsuario.dataset.idTurista; // Obtener el id del turista
        console.log("nombreUsuario:", nombreUsuario);
        console.log("ID del turista:", idTurista);

        // Validar que los campos no estén vacíos
        if (!nombreItinerario.trim() || !idTurista.trim()) {
            console.log("Los campos no pueden estar vacíos");
            return; // Detener la ejecución si alguno de los campos está vacío
        }

        if (nombreItinerario.trim().length < 5 || nombreItinerario.trim().length > 15) {
            console.log("El nombre del itinerario debe tener entre 5 y 15 caracteres.");
            return;
        }
        // Realizar la petición fetch para enviar los datos
        try {
            const res = await fetch('http://localhost:1234/api/itinerario/crearItinerario', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    Nombre: nombreItinerario,
                    id_Turista: idTurista
                })
            });

            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }

        const { id_Plan: idPlan, mensaje } = await res.json();
        console.log(mensaje, 'Nuevo id_Plan:', idPlan);

        // Llamamos a tu función pasando el idPlan recién creado
        await addPlaceToItinerary(idPlan, idMuseo, nombreMuseo);
        showDone(nombreMuseo, nombreItinerario);

            setTimeout(function() {
                window.location.reload();
            }, 1000);

        } catch (error) {
            console.error('Hubo un problema con la petición Fetch:', error);
        }
        });
    });

      }

      if (event.target.id === 'agreIti') {
          const idLugar = event.target.closest('.favorite-card').querySelector('.info-name').getAttribute('data-placeid');
          window.location.href = `/inicio?placeId=${idLugar}`;
      }

      if(event.target.id ==='tuBotonFavoritos')
      {
        const idTurista = document.getElementById("nombreUsuario").getAttribute('data-id-turista');
        const idLugar = event.target.closest('.favorite-card').querySelector('.info-name').getAttribute('data-placeid');
        const nombreMuseo=event.target.closest('.favorite-card').querySelector('.info-name').textContent.trim();
        console.log(idTurista, idLugar, nombreMuseo)
        Swal.fire({
            title: "¿Estás seguro?",
            text: "Esta acción agregara este Museo a Favoritos",
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#65B2C6",
            cancelButtonColor: "#D63D6C",
            confirmButtonText: "Estoy seguro",
            cancelButtonText: "Regresar"
        }).then((result) => {
            if (result.isConfirmed) {
               
                addFavorite(idLugar, nombreMuseo, idTurista);
            }
        });
      }

      if(event.target.id ==='tuBotonVisitados')
      {
        const idTurista = document.getElementById("nombreUsuario").getAttribute('data-id-turista');
        const idLugar = event.target.closest('.favorite-card').querySelector('.info-name').getAttribute('data-placeid');
        const nombreMuseo=event.target.closest('.favorite-card').querySelector('.info-name').textContent.trim();
        console.log(idTurista, idLugar, nombreMuseo)
        Swal.fire({
            title: "¿Estás seguro?",
            text: "Esta acción agregara este Museo a Visitados",
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#65B2C6",
            cancelButtonColor: "#D63D6C",
            confirmButtonText: "Estoy seguro",
            cancelButtonText: "Regresar"
        }).then((result) => {
            if (result.isConfirmed) {
               
                addVisit(idLugar, nombreMuseo, idTurista);
            }
        });
      }

  });
});



// Inicializar la pantalla de favoritos cuando el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', () => {
    console.log("DOMContentLoaded, inicializando pantalla de favoritos");
    displayFavorites(1);
  });