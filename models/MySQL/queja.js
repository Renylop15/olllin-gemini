import { connectionMySQL } from '../../helpers/connectionMySQL.js'

export class QuejaModel {
  obtenerMuseosConSinQuejas = async (id_Museo) => {
    const query = 'select museo.id_Museo as "ID MUSEO", museo.Nombre as NombreMuseo, queja.Tipo_Queja from museo LEFT JOIN queja ON museo.id_Museo = queja.id_Museo;'
    const [rows] = await connectionMySQL.execute(query, [id_Museo])
    return rows
  }
    obtenerNumQuejasPorMuseo = async (id_Museo) => {
    const query = 'SELECT COUNT(*) AS num_quejas FROM Queja WHERE id_Museo = ?'
    const [rows] = await connectionMySQL.execute(query, [id_Museo])
    return rows[0]
  }

  static async crearQueja ({ entrada }) {
    const { Tipo_Queja: tipoQueja, id_Museo: idMuseo } = entrada
    try{
      await connectionMySQL.execute('INSERT INTO queja (Tipo_Queja, id_Museo) VALUES (?, ?)', [tipoQueja, idMuseo])
    }
    catch(error){
      throw new Error('No se pudo registrar la queja: ', error)
    }
    return 'La queja ha sido registrada exitosamente'
  }
}