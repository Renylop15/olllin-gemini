const API_URL = 'http://localhost:1234/api/lugarItinerario/obtenerLugaresItinerario';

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

async function getBestTransport(originCoords, destCoords, placeId) {
  const modes = ['DRIVING', 'WALKING', 'BICYCLING', 'TRANSIT'];
  const durations = [];

  for (let mode of modes) {
    try {
      const durationText = await getTime(originCoords, destCoords, mode);
      const durationInMin = parseFloat(durationText.split(' ')[0]);
      durations.push({ mode, duration: durationInMin, placeId });
    } catch (e) {
      console.warn(e);
    }
  }

  durations.sort((a, b) => a.duration - b.duration);
  return durations[0]; // { mode: 'WALKING', duration: 14 }
}

  async function getInfo(placeId) {
    console.log("getInfo llamada con place:", placeId);
    const { Place } = await google.maps.importLibrary('places');
    const place = new Place({ id: placeId, requestedLanguage: 'es' });

    await place.fetchFields({
        fields: [
            'displayName',
            'location' 
        ]
    });
    const lat = place.location?.lat();
    const lng = place.location?.lng();
    if (lat === undefined || lng === undefined) {
        console.warn('No se pudo obtener coordenadas para el lugar:', place);
    }
    return {
        name: place.displayName,
        placeID: place.id,
        coordinates: {
            lat,
            lng
        }
    };
}

async function calcularMetodosYSeleccionarMejor(lugares, originCoords) {
  const MuseumMetodo = [];

  for (let lugar of lugares) {
    const placeId = lugar['ID MUSEO'];
    const lugarInfo = await getInfo(placeId);
    const destinoCoords = lugarInfo.coordinates;
    const mejorMetodo = await getBestTransport(originCoords, destinoCoords, placeId);
    MuseumMetodo.push(mejorMetodo);
  }

  MuseumMetodo.sort((a, b) => a.duration - b.duration);
  return MuseumMetodo[0]; // Devuelve el mejor de ese paso
}

const OrdenarValores = async () => {
  let betterMuseums = [];
  const lugares = await fetchItineraryPlaces(miDato);
  let LugaresCopy = [...lugares]; // copia independiente
  const coordenadasActualesOrigen = await getUserLocation();

  let i = 0;
  while (LugaresCopy.length > 0) {
    let originCoords;

    if (i === 0) {
      originCoords = coordenadasActualesOrigen;
    } else {
      const previousPlaceId = betterMuseums[i - 1].placeId;
      const lugarInfo = await getInfo(previousPlaceId);
      originCoords = lugarInfo.coordinates;
    }

    const mejorOpcion = await calcularMetodosYSeleccionarMejor(LugaresCopy, originCoords);
    betterMuseums.push(mejorOpcion);

    // Eliminar museo ya elegido
    const indexToRemove = LugaresCopy.findIndex(
      m => m['ID MUSEO'] === mejorOpcion.placeId
    );
    if (indexToRemove !== -1) {
      LugaresCopy.splice(indexToRemove, 1);
    }

    i++;
  }

  console.log(betterMuseums);
};

/*const OrdenarValores = async () => {

let betterMuseums = []
const lugares = await fetchItineraryPlaces(miDato);
const LugaresCopy = lugares
const coordenadasActualesOrigen = await getUserLocation();
var i=0;
while(i< lugares.length)
{
let originCoords
    if(betterMuseums.length===0 && i===0)
    {
        originCoords = coordenadasActualesOrigen;
       let MuseumMetodo = []
        for(var j=0; j<LugaresCopy.length; j++)
        {
        let lugarActual
        lugarActual =LugaresCopy[j];
        placeId = lugarActual['ID MUSEO'];
        const lugarInfo = await getInfo(placeId)
        const destinoCoords = lugarInfo.coordinates;
        MuseumMetodo [j] = await getBestTransport(originCoords, destinoCoords, placeId);
        }
        MuseumMetodo.sort((a, b) => a.duration - b.duration);
        betterMuseums[i]=MuseumMetodo[i];
        const mejorPlaceId = betterMuseums[i]['placeId']; // O el campo correcto si es 'ID MUSEO'
        const indexToRemove = LugaresCopy.findIndex(m => m['ID MUSEO'] === mejorPlaceId);
        if (indexToRemove !== -1) {
            LugaresCopy.splice(indexToRemove, 1);
        }
        i++
    }else{
        let MuseumMetodo = []
        const placeIdA = betterMuseums[i-1].placeId;
        const lugarInfoA = await getInfo(placeIdA)
        const originCoords = lugarInfoA.coordinates;
        for(var j=0; j<LugaresCopy.length; j++)
        {
        let lugarActual
        lugarActual =LugaresCopy[j];
        placeId = lugarActual['ID MUSEO'];
        const lugarInfo = await getInfo(placeId)
        const destinoCoords = lugarInfo.coordinates;
        MuseumMetodo [j] = await getBestTransport(originCoords, destinoCoords, placeId);
        }
        MuseumMetodo.sort((a, b) => a.duration - b.duration);
        betterMuseums[i]=MuseumMetodo[i];
        const mejorPlaceId = betterMuseums[i]['placeId']; // O el campo correcto si es 'ID MUSEO'
        const indexToRemove = LugaresCopy.findIndex(m => m['ID MUSEO'] === mejorPlaceId);
        if (indexToRemove !== -1) {
            LugaresCopy.splice(indexToRemove, 1);
        }
        i++
    }
}
console.log(betterMuseums);
  }*/


