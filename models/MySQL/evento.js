import { connectionMySQL } from '../../helpers/connectionMySQL.js'

export class EventoModel {
  obtenerDescripcionEvento = async (id_Evento) => {
    const query = 'SELECT id_Evento, Descripcion, Fecha_Inicio, Fecha_Limite FROM evento_nightmuseums WHERE id_Evento = ? AND Fecha_Inicio >= CURDATE();'
    const [rows] = await connectionMySQL.execute(query, [id_Evento])
    return rows
  }

    obtenerMuseosPorEvento = async (id_Evento) => {
        const query = 'SELECT museo.id_Museo, museo.Nombre FROM evento_museo INNER JOIN museo ON evento_museo.id_Museo = museo.id_Museo WHERE evento_museo.id_Evento = ?'
        const [rows] = await connectionMySQL.execute(query, [id_Evento])
        return rows
    }
}