import { connectionMySQL } from '../../helpers/connectionMySQL.js'

export class MuseoVisitadoModel {
  static async obtenerTodosLosLugaresVisitados (idTurista) {
    const [museosVisitados] = await connectionMySQL.query('select id_Museo_Visitado, museo.id_Museo as "ID Museo", museo.Nombre as NombreMuseo from museo_visitado INNER JOIN museo ON museo_visitado.id_Museo = museo.id_Museo where museo_visitado.id_Turista = ?', [idTurista])

    return museosVisitados
  }

  static async obtenerLugarVisitadoPorId (idMuseoVisitado) {
    const [museoVisitado] = await connectionMySQL.query('select id_Museo_Visitado, id_Museo, id_Turista from museo_visitado where id_Museo_Visitado = ?;', [idMuseoVisitado])
    if (museoVisitado.length === 0) return false

    return museoVisitado[0]
  }

  static async obtenerLugarVisitadoPorIdLugarDeUnTurista ({ entrada }) {
    const {
      id_Museo: idMuseo, id_Turista: idTurista
    } = entrada

    const [museoVisitado] = await connectionMySQL.query('select id_Museo_Visitado, id_Museo, id_Turista from museo_visitado where id_Museo = ? and id_Turista = ?;', [idMuseo, idTurista])

    if (museoVisitado.length === 0) return false

    return museoVisitado[0]
  }

  static async crearLugarVisitado ({ entrada }) {
    const {
      id_Museo: idMuseo, id_Turista: idTurista
    } = entrada

    try {
      await connectionMySQL.query('insert into museo_visitado (id_Museo, id_Turista) values(?, ?);', [idMuseo, idTurista])
    } catch (error) {
      throw new Error(error)
    }

    return 'Museo visitado marcado con éxito'
  }

  static async eliminarLugarVisitado (idMuseoVisitado) {
    try {
      await connectionMySQL.query('delete from museo_visitado where id_Museo_Visitado = ?', [idMuseoVisitado])
    } catch (error) {
      throw new Error(error)
    }

    return 'Museo visitado eliminado con éxito'
  }
}
