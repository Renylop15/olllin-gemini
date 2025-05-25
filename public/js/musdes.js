
console.log("iniciandodespli");


// Define la URL de la API para obtener lugares favoritos
const API_URL = 'http://localhost:1234/api/lugar/';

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
                <img src="assets/icons/eliminarIcon.png" id="tuBotonEliminar" width="35px" height="35px" style="margin:0px 4px;">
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
    
  





document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('museodes'); // Asegúrate de usar el ID real de tu contenedor

  container.addEventListener('click', function(event) {
      if (event.target.id === 'tuBotonEliminar') {
          const idTurista = document.getElementById("nombreUsuario").getAttribute('data-id-turista');
          const idLugar = event.target.closest('.favorite-card').querySelector('.info-name').getAttribute('data-placeid');

          
          Swal.fire({
              title: "¿Estás seguro?",
              text: "Esta acción borrará este Museo de Favoritos",
              icon: "warning",
              showCancelButton: true,
              confirmButtonColor: "#65B2C6",
              cancelButtonColor: "#D63D6C",
              confirmButtonText: "Estoy seguro",
              cancelButtonText: "Regresar"
          }).then((result) => {
              if (result.isConfirmed) {
                 
                  removeFavorite(idLugar, idTurista);
              }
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


// Inicializar la pantalla de favoritos cuando el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', () => {
    console.log("DOMContentLoaded, inicializando pantalla de favoritos");
    displayFavorites(1);
  });