import { connectionMySQL } from '../../helpers/connectionMySQL.js'

export class EventoModel {
  obtenerDescripcionEvento = async () => {
    const query = 'SELECT id_Evento, Descripcion, Fecha_Inicio, Fecha_Limite FROM evento_nightmuseums WHERE Fecha_Inicio >= CURDATE();'
    const [rows] = await connectionMySQL.execute(query)
    return rows
  }

    obtenerMuseosPorEvento = async (id_Evento) => {
        const query = 'SELECT museo.id_Museo, museo.Nombre FROM evento_museo INNER JOIN museo ON evento_museo.id_Museo = museo.id_Museo INNER JOIN evento_nightmuseums ON evento_museo.id_Evento = evento_nightmuseums.id_Evento WHERE evento_museo.id_Evento = ?;'
        const [rows] = await connectionMySQL.execute(query, [id_Evento])
        return rows
    }

    obtenerEventosConMuseos = async () => {
  const query = `
    SELECT 
      e.id_Evento,
      e.Descripcion,
      e.Fecha_Inicio,
      e.Fecha_Limite,
      m.id_Museo,
      m.Nombre AS NombreMuseo
    FROM evento_nightmuseums e
    LEFT JOIN evento_museo em ON e.id_Evento = em.id_Evento
    LEFT JOIN museo m ON em.id_Museo = m.id_Museo
    WHERE e.Fecha_Inicio >= CURDATE()
    ORDER BY e.Fecha_Inicio ASC;
  `;

  const [rows] = await connectionMySQL.execute(query);
  return rows;
};


}