import { connectionMySQL } from '../../helpers/connectionMySQL.js'

export class MuseoFavoritoModel {
  static async obtenerTodosLosLugaresFavoritos (idTurista) {
    const [museosFavoritos] = await connectionMySQL.query('select id_Museo_Favorito, museo.id_Museo as "ID MUSEO", museo.Nombre as NombreMuseo from museo_favorito INNER JOIN museo ON museo_favorito.id_Museo = museo.id_Museo where Museo_favorito.id_Turista = ?', [idTurista])

    return museosFavoritos
  }

  static async obtenerLugarFavoritoPorId (idMuseoFavorito) {
    const [museoFavorito] = await connectionMySQL.query('select id_Museo_Favorito, id_Museo, id_Turista from museo_favorito where id_Museo_Favorito = ?;', [idMuseoFavorito])
    if (museoFavorito.length === 0) return false

    return museoFavorito[0]
  }

  static async obtenerLugarFavoritoPorIdLugarDeUnTurista ({ entrada }) {
    const {
      id_Museo: idMuseo, id_Turista: idTurista
    } = entrada

    const [museoFavorito] = await connectionMySQL.query('select id_Museo_Favorito, id_Museo, id_Turista from museo_favorito where id_Museo = ? and id_Turista = ?;', [idMuseo, idTurista])

    if (museoFavorito.length === 0) return false

    return museoFavorito[0]
  }

  static async crearLugarFavorito ({ entrada }) {
    const {
      id_Museo: idMuseo, id_Turista: idTurista
    } = entrada

    try {
      await connectionMySQL.query('insert into museo_favorito (id_Museo, id_Turista) values(?, ?);', [idMuseo, idTurista])
    } catch (error) {
      throw new Error(error)
    }

    return 'Museo favorito creado con éxito'
  }

  static async eliminarLugarFavorito (idMuseoFavorito) {
    try {
      await connectionMySQL.query('delete from museo_favorito where id_Museo_Favorito = ?', [idMuseoFavorito])
    } catch (error) {
      throw new Error(error)
    }

    return 'Museo favorito eliminado con éxito'
  }
}
