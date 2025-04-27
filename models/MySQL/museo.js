import { connectionMySQL } from '../../helpers/connectionMySQL.js'

export class MuseoModel {
  static async obtenerTodosLosLugares () {
    const [museos] = await connectionMySQL.query('select id_Museo as "ID MUSEO", Nombre as NombreMuseo from museo')

    return museos
  }

  static async obtenerLugarPorId (idMuseo) {
    const [museo] = await connectionMySQL.query('select * from museo where id_Museo = ?;', [idMuseo])
    if (museo.length === 0) return false

    return museo[0]
  }

  static async crearLugar ({ entrada }) {
    const {
      id_Museo: idMuseo, Nombre
    } = entrada

    const existeMuseo = await this.obtenerLugarPorId(idMuseo)

    if (existeMuseo !== false) return 'Ya existe un lugar con ese id'

    try {
      await connectionMySQL.query('insert into museo (id_Museo, Nombre) values(?, ?);', [idMuseo, Nombre])
      const [museoCreado] = await connectionMySQL.query('select * from museo where id_Museo = ?;', [idMuseo])
      return museoCreado[0]
    } catch (error) {
      throw new Error(error)
    }
  }
}
