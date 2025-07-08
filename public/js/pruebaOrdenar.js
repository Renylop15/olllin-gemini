const API_URL = 'http://localhost:1234/api/lugarItinerario/obtenerLugaresItinerario';
let placesService; 
let miDato = document.cookie.split('; ').find(row => row.startsWith('miDato='));
miDato = miDato ? miDato.split('=')[1] : null;

console.log(miDato);

const getUserLocation = () => {
  return new Promise((resolve, reject) => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        ({ coords: { latitude, longitude } }) => {
          resolve({ lat: latitude, lng: longitude });
        },
        () => reject("No se pudo obtener la ubicación del usuario")
      );
    } else {
      reject("Geolocalización no soportada");
    }
  });
};

async function fetchItineraryPlaces(idPlan) {
    console.log("fetchItineraryPlaces llamada con idItinerario:", idPlan);
    try {
        const response = await fetch(API_URL, {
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

function getTime(originCoords, destCords, mode){
    let directionsService = new google.maps.DirectionsService();
    const request = {
      origin: originCoords,
      destination: destCords,
      travelMode: mode
    }
  
    return new Promise((resolve, reject) => {
      directionsService.route(request, function (response, status) {
        if (status === "OK") {
          const duration = response.routes[0].legs[0].duration.text;
          resolve(duration);
        } else {
          console.error('Error', status);
        }
      });
    });
  } 

function parseDurationToMinutes(text) {
  let total = 0;
  const hourMatch = text.match(/(\d+)\s*h/);
  const minMatch  = text.match(/(\d+)\s*min/);

  if (hourMatch) total += parseInt(hourMatch[1], 10) * 60;
  if (minMatch)  total += parseInt(minMatch[1], 10);

  return total;
}



async function getBestTransport(originCoords, destCoords, placeId, id_Plan_Museo) {
  const modes = ['DRIVING', 'WALKING', 'BICYCLING', 'TRANSIT'];
  const durations = [];

  for (let mode of modes) {
    try {
      const durationText = await getTime(originCoords, destCoords, mode);
      const durationInMin = parseDurationToMinutes(durationText);
      durations.push({id_Plan_Museo, placeId, mode, duration: durationInMin });

    } catch (e) {
      console.warn(e);
    }
  }
  console.log(durations)
  durations.sort((a, b) => a.duration - b.duration);
  return durations[0]; // { mode: 'WALKING', duration: 14 }
}

async function getInfo(placeId) {
  // 1) Importa la librería places (solo la primera vez que la necesites)
  const { Place } = await google.maps.importLibrary('places');

  // 2) Crea la instancia de Place
  const place = new Place({ id: placeId, requestedLanguage: 'es' });

  // 3) Pide SOLO estos dos campos: displayName y location
  await place.fetchFields({
    fields: [
      'displayName', // nombre legible
      'location'     // coordenadas LatLng
    ]
  });

  // 4) Extrae lat y lng de place.location
  const lat = place.location.lat();
  const lng = place.location.lng();

  // 5) Devuelve el objeto con la forma que tu resto de código espera
  return {
    name: place.displayName,
    placeId,
    coordinates: { lat, lng }
  };
}

async function calcularMetodosYSeleccionarMejor(lugares, originCoords) {
  const MuseumMetodo = [];

  for (let lugar of lugares) {
    const IDPlanMuseo = lugar['ID'];
    const placeId = lugar['ID MUSEO'];
    const lugarInfo = await getInfo(placeId);
    const destinoCoords = lugarInfo.coordinates;
    const mejorMetodo = await getBestTransport(originCoords, destinoCoords, placeId, IDPlanMuseo);
    MuseumMetodo.push(mejorMetodo);
  }
  console.log(MuseumMetodo)
  MuseumMetodo.sort((a, b) => a.duration - b.duration);
  return MuseumMetodo[0]; // Devuelve el mejor de ese paso
}

const OrdenarValores = async () => {
  let betterMuseums = [];
  const lugares = await fetchItineraryPlaces(miDato);
  let LugaresCopy = [...lugares]; // copia independiente
  const coordenadasActualesOrigen = await getUserLocation();
  console.log(coordenadasActualesOrigen)

  let i = 0;
  while (lugares.length > 0) {
    let originCoords;

    if (i === 0) {
      originCoords = coordenadasActualesOrigen;
    } else {
      const previousPlaceId = betterMuseums[i - 1].placeId;
      const lugarInfo = await getInfo(previousPlaceId);
      originCoords = lugarInfo.coordinates;
    }

    const mejorOpcion = await calcularMetodosYSeleccionarMejor(lugares, originCoords);
    console.log(mejorOpcion)
    betterMuseums.push({
      id_Plan_Museo:mejorOpcion.id_Plan_Museo,
      MetodoTransporte:mejorOpcion.mode,
      Posicion:i,
      placeId: mejorOpcion.placeId
    });

    // Eliminar museo ya elegido
    const indexToRemove = lugares.findIndex(
      m => m['ID MUSEO'] === mejorOpcion.placeId
    );
    if (indexToRemove !== -1) {
      console.log(lugares.splice(indexToRemove, 1))
    }

    i++;
  }

  console.log(betterMuseums);

  return betterMuseums
};


async function fetchEditIti(betterMuseums){
    try {
        const response = await fetch('http://localhost:1234/api/lugarItinerario/editarLugarItinerario', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(betterMuseums)
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching delete adventure places:', error);
    }
}

/*function obtenerHoraActual() {
  const ahora = new Date();

  const horas = String(ahora.getHours()).padStart(2, '0');
  const minutos = String(ahora.getMinutes()).padStart(2, '0');
  const segundos = String(ahora.getSeconds()).padStart(2, '0');

  return `${horas}:${minutos}:${segundos}`;
}*/
/*
function sePuedeLlegar(minutosEstimados, horaCierre) {
  const ahora = new Date();

  // Calcular la hora estimada de llegada
  const llegadaEstimada = new Date(ahora.getTime() + minutosEstimados * 60000);

  // Crear objeto Date para la hora de cierre (hoy mismo)
  const [horasCierre, minutosCierre] = horaCierre.split(':').map(Number);
  const cierre = new Date();
  cierre.setHours(horasCierre, minutosCierre, 0, 0);

  // Comparar llegada vs cierre
  if (llegadaEstimada > cierre) {
    return {
      puedeLlegar: false,
      mensaje: '❌ No se puede llegar antes del cierre del museo.'
    };
  }

  // Verificar si hay al menos 1 hora para recorrer
  const tiempoDisponibleMin = (cierre - llegadaEstimada) / 60000;

  if (tiempoDisponibleMin < 60) {
    return {
      puedeLlegar: true,
      suficienteTiempo: false,
      mensaje: `⚠️ Se puede llegar antes del cierre, pero solo quedarían ${Math.floor(tiempoDisponibleMin)} minutos para recorrer el museo.`
    };
  }

  return {
    puedeLlegar: true,
    suficienteTiempo: true,
    mensaje: '✅ Se puede llegar a tiempo y hay al menos 1 hora disponible para la visita.'
  };
}
*/


const organizar = document.getElementById('btnOrg');
organizar.addEventListener('click', async function() {
//const resultado = sePuedeLlegar(120, "18:30");
//console.log(resultado.mensaje);

   Swal.fire({
    title: "¿Estás seguro?",
                text: "Esta accion editara el orden de los Museos en el Plan",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#65B2C6",
                cancelButtonColor: "#D63D6C",
                confirmButtonText: "Estoy seguro",
                cancelButtonText: "Regresar"
   }).then(async(result) => {
    if (result.isConfirmed) {
  let overlay = document.getElementById('loadingOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'loadingOverlay';
    overlay.innerHTML = `
      <div class="spinner"></div>
      <p>Actualizando itinerario…</p>
    `;
    document.body.appendChild(overlay);
  }

  overlay.classList.add('active');

  const betterMuseums = await OrdenarValores(); 

  for (let museo of betterMuseums) {
    await fetchEditIti(museo);
  }
  location.reload();
  }
});
});