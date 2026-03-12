import requests
from bs4 import BeautifulSoup
import os
import re
import json
import pymysql
import time
import random

from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

# ==============================
# HEADERS (ANTI BLOQUEO)
# ==============================
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "es-MX,es;q=0.9,en;q=0.8"
}

# ==============================
# SESSION CON RETRY
# ==============================
session = requests.Session()
session.headers.update(HEADERS)

retries = Retry(
    total=5,
    backoff_factor=1.5,
    status_forcelist=[429, 500, 502, 503, 504],
    allowed_methods=["GET"]
)

adapter = HTTPAdapter(max_retries=retries)
session.mount("http://", adapter)
session.mount("https://", adapter)

# ==============================
# GOOGLE MAPS
# ==============================
gmaps_api_key = 'AIzaSyDooG38M5nHQ27rkwNWU5X-lX-rDjJFQCw'
PLACE_ID_CACHE = {}

def get_place_data(place_name):
    if place_name in PLACE_ID_CACHE:
        return PLACE_ID_CACHE[place_name]

    try:
        # Paso 1: Find Place
        resp = session.get(
            'https://maps.googleapis.com/maps/api/place/findplacefromtext/json',
            params={
                'input': f"{place_name}, Ciudad de México, México",
                'inputtype': 'textquery',
                'fields': 'place_id',
                'key': gmaps_api_key
            },
            timeout=10
        )
        data = resp.json()
        pid = data.get('candidates', [{}])[0].get('place_id')

        if not pid:
            print(f"[WARN] No place_id para {place_name}")
            return None, None, None

        # Paso 2: Place Details para geometry
        details = session.get(
            'https://maps.googleapis.com/maps/api/place/details/json',
            params={
                'place_id': pid,
                'fields': 'geometry',
                'key': gmaps_api_key
            },
            timeout=10
        ).json()
        
        location = details.get('result', {}).get('geometry', {}).get('location', {})

        

        lat = location.get('lat')
        lng = location.get('lng')

        PLACE_ID_CACHE[place_name] = (pid, lat, lng)

        time.sleep(random.uniform(1.2, 2.5))

        return pid, lat, lng

    except Exception as e:
        print(f"[WARN] Google Maps falló: {place_name} -> {e}")
        return None, None, None


# ==============================
# BASE DE DATOS
# ==============================
conn = pymysql.connect(
    host='localhost',
    user='root',
    password='',
    database='ollin',
    charset='utf8mb4',
    cursorclass=pymysql.cursors.DictCursor
)
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS museo (
    id_Museo VARCHAR(100),
    Nombre VARCHAR(255) UNIQUE,
    Informacion_JSON JSON,
    Latitud DOUBLE,
    Longitud DOUBLE
) CHARACTER SET utf8mb4;
""")

# ==============================
# CONFIGURACIÓN SCRAPING
# ==============================
base_url = 'https://sic.cultura.gob.mx'

DAYS_ORDER = [
    'Lunes', 'Martes', 'Miércoles',
    'Jueves', 'Viernes', 'Sábado', 'Domingo'
]

COST_LABELS = [
    'Entrada general', 'Entrada libre',
    'Entrada gratuita', 'gratuita', 'libre', 'Admisión general'
]

schedule_pattern = re.compile(
    r'(Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo).*?\d{1,2}(:\d{2})?\s*(a|-)\s*\d{1,2}(:\d{2})?',
    re.IGNORECASE
)

time_range_pattern = re.compile(
    r'(\d{1,2}(?::\d{2})?)\s*(?:a|-)\s*(\d{1,2}(?::\d{2})?)',
    re.IGNORECASE
)


# ==============================
# FUNCIÓN RANGO DE DÍAS
# ==============================
def expand_day_range(text):
    time_match = time_range_pattern.search(text)
    if not time_match:
        return [], None

    horario_in = time_match.group(1)
    horario_out = time_match.group(2)

    horario_obj = {
        "HorarioIn": horario_in,
        "HorarioOut": horario_out
    }

    range_match = re.search(
        r'(Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo)\s*a\s*'
        r'(Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo)',
        text,
        re.IGNORECASE
    )

    if range_match:
        start, end = map(str.capitalize, range_match.groups())
        i1 = DAYS_ORDER.index(start)
        i2 = DAYS_ORDER.index(end)
        return DAYS_ORDER[i1:i2 + 1], horario_obj

    for day in DAYS_ORDER:
        if day.lower() in text.lower():
            return [day], horario_obj

    return [], None

# ==============================
# LISTA PRINCIPAL
# ==============================
main_url = f'{base_url}/lista.php?table=museo&estado_id=9'
resp = session.get(main_url, timeout=15)
time.sleep(random.uniform(2, 4))
soup = BeautifulSoup(resp.text, 'html.parser')
municipios = soup.find_all('div', class_='resultado')

# ==============================
# ITERACIÓN
# ==============================
for elem in municipios:
    link = elem.find('a')
    if not link:
        continue

    municipio = link.text.strip()
    print(f"\n📍 Municipio: {municipio}")

    mun_resp = session.get(base_url + '/' + link['href'], timeout=15)
    time.sleep(random.uniform(2, 4))
    msoup = BeautifulSoup(mun_resp.text, 'html.parser')
    museos = msoup.select('div.contlist div.textolist')

    for m in museos:
        try:
            tag = m.find('span', class_='nombrelist')
            if not tag:
                continue

            nombre = tag.text.strip()

            cursor.execute("SELECT 1 FROM museo WHERE Nombre=%s", (nombre,))
            if cursor.fetchone():
                print(f"⏭ Omitido: {nombre}")
                continue

            ficha_url = base_url + tag.find('a')['href']
            ficha_resp = session.get(ficha_url, timeout=15)
            time.sleep(random.uniform(2, 4))
            ficha = BeautifulSoup(ficha_resp.text, 'html.parser')

            horarios_by_day = {d: [] for d in DAYS_ORDER}
            horarios_otros = []

            for p in ficha.find_all('p'):
                text = BeautifulSoup(
                    re.sub(r'<br\s*/?>', '.', str(p)),
                    'html.parser'
                ).get_text()

                for seg in [s.strip() for s in text.split('.') if s.strip()]:
                    if schedule_pattern.search(seg):
                        days, horario = expand_day_range(seg)
                        if days:
                            for d in days:
                                horarios_by_day[d].append(horario)
                        else:
                            horarios_otros.append(seg)

            precios_by_label = {lbl: [] for lbl in COST_LABELS}
            precios_otros = []

            for p in ficha.find_all('p'):
                text = p.get_text(separator='\n')
                for line in text.split('\n'):
                    if schedule_pattern.search(line):
                        continue
                    for lbl in COST_LABELS:
                        if lbl.lower() in line.lower():
                            precios_by_label[lbl].append(line.strip())
                            break

            secciones = {}
            for sec in ficha.find_all('div', class_='subtemas'):
                t = sec.find('span', class_='subtemas_titulo')
                c = sec.find('div', class_='item_ficha')
                if t and c:
                    secciones[t.text.strip()] = c.text.strip()

            info = {
                'Municipio': municipio,
                'URL': ficha_url,
                'HorariosByDay': horarios_by_day,
                'HorariosOtros': horarios_otros,
                'CostosByLabel': precios_by_label,
                'CostosOtros': precios_otros,
                'Secciones': secciones
            }

            pid, lat, lng = get_place_data(nombre)

            try:
                if lat is not None:
                    lat = float(lat)
                if lng is not None:
                    lng = float(lng)

                

            except Exception as e:
                print(f"[ERROR] Conversión coords: {e}")
                lat = None
                lng = None

            print(f"[DEBUG] Guardando: {nombre} -> PID={pid} lat={lat} lng={lng}")

            cursor.execute(
                """
                INSERT INTO museo 
                    (id_Museo, Nombre, Informacion_JSON, Latitud, Longitud)
                VALUES 
                    (%s, %s, %s, %s, %s)
                """,
                (
                    pid,
                    nombre,
                    json.dumps(info, ensure_ascii=False),
                    lat if lat is not None else None,
                    lng if lng is not None else None
                )
            )


            conn.commit()

            print(f"✔ Guardado: {nombre}")

        except Exception as e:
            print(f"[ERROR] Museo fallido: {e}")
            continue

# ==============================
# CIERRE
# ==============================
cursor.close()
conn.close()
