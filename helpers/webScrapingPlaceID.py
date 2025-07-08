import requests
from bs4 import BeautifulSoup
import os
import re
import json
import pymysql
import time

# Configuración de Google Maps API
gmaps_api_key = 'AIzaSyD-5ZhGtoDmE5jqo4AgQMwuRlUUKReCwBM'

def get_place_id(place_name, api_key=gmaps_api_key):
    url = 'https://maps.googleapis.com/maps/api/place/findplacefromtext/json'
    params = {
        'input': f"{place_name}, Ciudad de México, México",
        'inputtype': 'textquery',
        'fields': 'place_id',
        'key': api_key
    }
    try:
        resp = requests.get(url, params=params, timeout=10)
        resp.raise_for_status()
        data = resp.json()
        candidates = data.get('candidates', [])
        return candidates[0]['place_id'] if candidates else None
    except requests.exceptions.RequestException as e:
        print(f"[ERROR] Falló consulta a Google Maps para '{place_name}': {e}")
        return None

# Conexión a la base de datos MySQL
conn = pymysql.connect(
    host='localhost', user='root', password='',
    database='ollin2', charset='utf8mb4', cursorclass=pymysql.cursors.DictCursor
)
cursor = conn.cursor()

# Crear tabla si no existe
table_sql = '''
CREATE TABLE IF NOT EXISTS Museos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_Museo VARCHAR(100) NULL,
    Nombre_Museo VARCHAR(255) NOT NULL UNIQUE,
    Informacion_JSON JSON
) CHARACTER SET utf8mb4;
'''
cursor.execute(table_sql)

# Configuración de scraping
base_url = 'https://sic.cultura.gob.mx'
base_folder = 'museos'
os.makedirs(base_folder, exist_ok=True)

# Patrones para horarios y costos
DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo',
        'Fines de semana', 'Sábados', 'Domingos', 'abierto']
COST_LABELS = ['Abierto al público', 'Entrada general', 'Entrada libre', 'Entrada gratuita',
               'acceso es gratuito', 'entrada es gratuita', 'gratuita', 'libre']

schedule_pattern = re.compile(
    r"\b(?:" + "|".join(DAYS) + r").*?\d{1,2}(?::\d{2})?\s*(?:a|A)\s*\d{1,2}(?::\d{2})?\s*(?:h|hrs?)\b",
    re.IGNORECASE
)
time_range_pattern = re.compile(
    r"\d{1,2}(?::\d{2})?\s*(?:a|A)\s*\d{1,2}(?::\d{2})?", re.IGNORECASE
)

# Paso 1: Lista de municipios
main_url = f'{base_url}/lista.php?table=museo&estado_id=9'
try:
    resp = requests.get(main_url, timeout=10)
    time.sleep(0.5)
    soup = BeautifulSoup(resp.text, 'html.parser')
except requests.exceptions.RequestException as e:
    print(f"[ERROR] No se pudo acceder a la lista principal: {e}")
    cursor.close()
    conn.close()
    exit()

municipios = soup.find_all('div', class_='resultado')

for elem in municipios:
    link = elem.find('div', class_='texto').find('a') if elem.find('div', class_='texto') else None
    if not link:
        continue
    municipio = link.text.strip()
    folder = os.path.join(base_folder, re.sub(r'[\\/:*?"<>|]', '_', municipio))
    os.makedirs(folder, exist_ok=True)

    mun_url = f"{base_url}/{link['href']}"
    try:
        mun_resp = requests.get(mun_url, timeout=10)
        time.sleep(0.5)
        msoup = BeautifulSoup(mun_resp.text, 'html.parser')
    except requests.exceptions.RequestException as e:
        print(f"[ERROR] No se pudo acceder al municipio '{municipio}': {e}")
        continue

    museos = msoup.select('div.contlist div.textolist')
    for m in museos:
        tag = m.find('span', class_='nombrelist')
        if not tag:
            continue
        nombre_text = tag.text.strip()

        # Revisar si ya existe en la base
        cursor.execute("SELECT 1 FROM Museos WHERE Nombre_Museo = %s", (nombre_text,))
        if cursor.fetchone():
            print(f"Omitido (ya existe): {nombre_text}")
            continue

        ficha_url = base_url + tag.find('a')['href']
        try:
            ficha_resp = requests.get(ficha_url, timeout=10)
            time.sleep(0.5)
            ficha_resp.raise_for_status()
            ficha_soup = BeautifulSoup(ficha_resp.text, 'html.parser')
        except requests.exceptions.RequestException as e:
            print(f"[ERROR] No se pudo acceder a la ficha de '{nombre_text}': {e}")
            continue

        # Extracción de información
        horarios = []
        for p in ficha_soup.find_all('p'):
            html = re.sub(r'<br\s*/?>', '.', str(p))
            text = BeautifulSoup(html, 'html.parser').get_text(separator=' ', strip=True)
            for part in [pt.strip() for pt in text.split('.') if pt.strip()]:
                if (schedule_pattern.search(part) or time_range_pattern.search(part)) and any(day.lower() in part.lower() for day in DAYS):
                    horarios.append(part.rstrip('.').strip())
        horarios_by_day = {day: [] for day in DAYS}
        horarios_otros = []
        for seg in horarios:
            placed = False
            for day in DAYS:
                if seg.lower().startswith(day.lower()):
                    horarios_by_day[day].append(seg)
                    placed = True
                    break
            if not placed:
                horarios_otros.append(seg)

        precios_by_label = {lbl: [] for lbl in COST_LABELS}
        precios_otros = []
        for p in ficha_soup.find_all('p'):
            html = re.sub(r'<br\s*/?>', '\n', str(p))
            text = BeautifulSoup(html, 'html.parser').get_text(separator='\n', strip=True)
            for line in [ln.strip().rstrip('.') for ln in text.split('\n') if ln.strip()]:
                if schedule_pattern.search(line) or time_range_pattern.search(line):
                    continue
                matched = False
                for lbl in COST_LABELS:
                    if lbl.lower() in line.lower():
                        precios_by_label[lbl].extend([m.strip() for m in line.split(',') if m.strip()])
                        matched = True
                        break
                if not matched and re.search(r'\$\s?\d+', line):
                    precios_otros.append(line)

        secciones = {}
        for sec in ficha_soup.find_all('div', class_='subtemas'):
            titulo = sec.find('span', class_='subtemas_titulo')
            cuerpo = sec.find('div', class_='item_ficha')
            if titulo and cuerpo:
                secciones[titulo.get_text(strip=True)] = cuerpo.get_text(separator='\n', strip=True)

        info_obj = {
            'Municipio': municipio,
            'URL': ficha_url,
            'HorariosByDay': horarios_by_day,
            'HorariosOtros': horarios_otros,
            'CostosByLabel': precios_by_label,
            'CostosOtros': precios_otros,
            'Secciones': secciones
        }
        pid = get_place_id(nombre_text)
        time.sleep(0.5)
        info_json = json.dumps(info_obj, ensure_ascii=False)

        insert_sql = "INSERT INTO Museos (id_Museo, Nombre_Museo, Informacion_JSON) VALUES (%s, %s, %s)"
        try:
            cursor.execute(insert_sql, (pid, nombre_text, info_json))
            conn.commit()
            print(f"Guardado: {nombre_text} (Place ID: {pid})")
        except Exception as db_err:
            print(f"[ERROR] No se pudo guardar '{nombre_text}' en la base de datos: {db_err}")
            conn.rollback()

# Cerrar conexión
cursor.close()
conn.close()
