console.log("iniciandodespli");


// Define la URL de la API para obtener lugares favoritos
const API_URL = 'http://localhost:1234/api/lugarVisitado/obtenerLugaresVisitados';

// Función para obtener los lugares favoritos del usuario
async function fetchVisitPlaces(idTurista) {
    console.log("fetchVisitPlaces llamada con idTurista:", idTurista);
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idTurista })
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching favorite places:', error);
    }
}

async function fetchNumVisitPlaces(idTurista) {
    console.log("fetchNumVisitPlaces llamada con idTurista:", idTurista);
    try {
        const response = await fetch('http://localhost:1234/api/lugarVisitado/obtenerNumMuseoVisitadoMes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idTurista })
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching favorite places:', error);
    }
}

// Función para obtener la información de un lugar sin utilizar el mapa
function getInfo(place) {
    console.log("getInfo llamada con place:", place);
    return new Promise((resolve, reject) => {
      const request = {
        placeId: place,
        fields: ["place_id", "name", "formatted_address", "rating", "opening_hours", "formatted_phone_number", "website", "reviews", "photos", "type"],
      };
  
      // Crear un elemento div que no está adjunto al DOM para el servicio Places
      const service = new google.maps.places.PlacesService(document.createElement('div'));
      service.getDetails(request, async (place, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK) {
          const imgWidth = 1000;
          const imgHeight = 1000;
  
          const placeInfo = {
            name: place.name,
            type: place.types,
            placeID: place.place_id,
            address: place.formatted_address,
            rating: place.rating,
            opening_hours: place.opening_hours ? place.opening_hours.weekday_text : null, // Ajuste para opening_hours
            phone_number: place.formatted_phone_number,
            website: place.website,
          };
  
          if (place.reviews) {
            placeInfo.reviews = place.reviews.length > 0 ? place.reviews : null;
          } else {
            placeInfo.reviews = null;
          }
  
          if (place.photos && place.photos.length > 0) {
            const photoUrls = place.photos.map((photo) => {
              return photo.getUrl({ maxWidth: imgWidth, maxHeight: imgHeight });
            });
            placeInfo.photoUrls = photoUrls;
          } else {
            placeInfo.photoUrls = null;
          }
          resolve(JSON.stringify(placeInfo, null, 2));
        } else {
          reject("Error al obtener detalles del museo");
        }
      });
    });
  }
  

  function createVisitCard(placeInfo) {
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
    <div class="visit-card">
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


async function displayVisit() {

        setTimeout(async () => {
      
          const nombreUsuario = document.getElementById("nombreUsuario");
          const idTurista = nombreUsuario.getAttribute('data-id-turista');
          
          const visitPlaces = await fetchVisitPlaces(idTurista);
          const visitnumPlaces = await fetchNumVisitPlaces(idTurista);
          const visitContainer = document.getElementById('visides');
          console.log('Numero de Museos visitados este mes:', visitnumPlaces.cantidad);
  
  if (visitPlaces && visitPlaces.length > 0) {
    visitContainer.innerHTML = ''; // Limpiar el contenedor antes de añadir nuevas tarjetas
    for (const place of visitPlaces) {
        const placeInfo = await getInfo(place["ID LUGAR"]);
        const visitCardHtml = createVisitCard(placeInfo);
        visitContainer.innerHTML += visitCardHtml;
      }
  } else {
    visitContainer.innerHTML = `
      <div class="no-favorites-message">
        <p>No hay museos visitados agregados aún.</p>
        <button onclick="location.href='/inicio'">Ir a agregar</button>
      </div>
    `;
  }
          
        }, 250); 
      
}





document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('favodes'); // Asegúrate de usar el ID real de tu contenedor

  container.addEventListener('click', function(event) {
      if (event.target.id === 'tuBotonEliminar') {
          const idTurista = document.getElementById("nombreUsuario").getAttribute('data-id-turista');
          const idLugar = event.target.closest('.visit-card').querySelector('.info-name').getAttribute('data-placeid');

          
          Swal.fire({
              title: "¿Estás seguro?",
              text: "Esta acción borrará este lugar de Favoritos",
              icon: "warning",
              showCancelButton: true,
              confirmButtonColor: "#65B2C6",
              cancelButtonColor: "#D63D6C",
              confirmButtonText: "Estoy seguro",
              cancelButtonText: "Regresar"
          }).then((result) => {
              if (result.isConfirmed) {
                 
                removeVisit(idLugar, idTurista);
              }
          });
      }

      if (event.target.id === 'agreIti') {
          const idLugar = event.target.closest('.visit-card').querySelector('.info-name').getAttribute('data-placeid');
          window.location.href = `/inicio?placeId=${idLugar}`;
      }
  });
});




function removeVisit(idLugar, idTurista) {
  fetch('http://localhost:1234/api/lugarVisitado/eliminarLugarVisitado', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
          id_Lugar: idLugar,
          id_Turista: idTurista
      })
  })
  .then(response => response.json())
  .then(data => {
      console.log('Museo eliminado de visitados:', data);

      Swal.fire({
          title: "¡Eliminado!",
          text: "El museo ha sido borrado de Visitados",
          icon: "success"
      }).then(() => {
          window.location.reload();
      });
  })
  .catch(error => {
      console.error('Error al eliminar museo de visitados:', error);
  });
}


// Inicializar la pantalla de favoritos cuando el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', () => {
    console.log("DOMContentLoaded, inicializando pantalla de favoritos");
    displayVisit();
  });