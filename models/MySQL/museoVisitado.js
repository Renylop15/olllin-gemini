import { connectionMySQL } from '../../helpers/connectionMySQL.js'

export class MuseoVisitadoModel {
  static async obtenerTodosLosLugaresVisitados (idTurista) {
    const [museosVisitados] = await connectionMySQL.query('select id_Museo_Visitado, museo.id_Museo as "ID MUSEO", museo.Nombre as NombreMuseo from museo_visitado INNER JOIN museo ON museo_visitado.id_Museo = museo.id_Museo where museo_visitado.id_Turista = ?', [idTurista])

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


static async obtenerNumMuseoMes (idTurista) {
    const [[resultado]] = await connectionMySQL.query('SELECT COUNT(DISTINCT id_Museo) AS Museos_Visitados_Este_Mes FROM museo_visitado WHERE id_Turista = ? AND MONTH(Fecha_Visitado) = MONTH(CURDATE()) AND YEAR(Fecha_Visitado) = YEAR(CURDATE());', [idTurista])

    return resultado.Museos_Visitados_Este_Mes;
  } 

  static async obtenerNumMuseoAno (idTurista) {
    const [[resultado]] = await connectionMySQL.query('SELECT COUNT(DISTINCT id_Museo) AS Museos_Visitados_Este_Ano FROM museo_visitado WHERE id_Turista = ? AND Fecha_Visitado >= CONCAT(YEAR(CURDATE()), "-01-01") AND Fecha_Visitado <  CONCAT(YEAR(CURDATE())+1, "-01-01");', [idTurista])

    return resultado.Museos_Visitados_Este_Ano;
  } 

  static async recomendarMuseos () {
    const [museosRecomendados]  = await connectionMySQL.query(`SELECT 
       museo_visitado.id_Museo,
       museo.Nombre, 
       COUNT(*) AS total_visitas 
       FROM museo_visitado 
       INNER JOIN museo ON museo_visitado.id_Museo = museo.id_Museo 
       GROUP BY id_Museo 
       ORDER BY total_visitas DESC LIMIT 5;`)
    return museosRecomendados
  }
}