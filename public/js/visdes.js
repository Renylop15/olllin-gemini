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
    	<div class="card-left">
	        <img src="${placeInfo.photoUrls ? placeInfo.photoUrls[0] : 'assets/icons/Lugarejemplo.PNG'}" alt="Museo"/> 
		</div>
        <div class="card-info-grid">
    		<div class="title-rating">
	            <span class="info-name" id="info-name" data-placeid="${placeInfo.placeID}">
		    		${placeInfo.name || 'Nombre no especificado'}
			    </span>
            	<div class="rating">
            		<div class="stars" id="stars">
            				${starsHtml}
            		</div>
                	<span class="score" id="score">
					    ${rating}/5
				    </span>
            	</div>
            </div>


            <div class="address">
            	<img src="assets/icons/ubicacionIcon.png" width="15px" height="15px" style="margin:0px 4px;">
			    ${placeInfo.address}
            </div>
            <div class="schedule">
            	<img src="assets/icons/reloj2.png" width="15px" height="15px" style="margin:0px 4px;">
            	<strong>Horarios:</strong>${horarioHtml}
        	</div>
        	<div class="card-actions">
                <img src="assets/icons/checkedRosa.png" id="tuBotonEliminar">
            	<img src="assets/icons/origenIcon.png" id= "agreIti">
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
          console.log(visitPlaces[0])
          const visitContainer = document.getElementById('visides'); 
  if (visitPlaces && visitPlaces.length > 0) {
    visitContainer.innerHTML = ''; // Limpiar el contenedor antes de añadir nuevas tarjetas
    /* codigo para imprimir todos los museos visitados
    for (const place of visitPlaces) {
        const placeInfo = await getInfo(place["ID MUSEO"]);
        const visitCardHtml = createVisitCard(placeInfo);
        visitContainer.innerHTML += visitCardHtml;
      }*/
     //codigo para solo imprimir un museo visitado
        const place = visitPlaces[0]; // o el índice que quieras
        const placeInfo = await getInfo(place["ID MUSEO"]);
        const visitCardHtml = createVisitCard(placeInfo);
        visitContainer.innerHTML += visitCardHtml;
  } else {
    visitContainer.innerHTML = `
      <div class="no-favorites-message">
        <p data-i18n="no_visited_museums">No hay museos visitados agregados aún.</p>
        <button data-i18n="add" onclick="location.href='/inicio'">Ir a agregar</button>
      </div>
    `;
  }
          
        }, 250); 
      
}





document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('visides'); // Asegúrate de usar el ID real de tu contenedor

  container.addEventListener('click', function(event) {
      if (event.target.id === 'tuBotonEliminar') {
          const idTurista = document.getElementById("nombreUsuario").getAttribute('data-id-turista');
          const idLugar = event.target.closest('.visit-card').querySelector('.info-name').getAttribute('data-placeid');
            console.log("Eliminar lugar visitado:", idLugar, "para turista:", idTurista);
          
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
          id_Museo: idLugar,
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