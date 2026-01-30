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
    crearQueja = async ({ entrada }) => {
    const {
        Tipo_Queja, id_Museo
    } = entrada

    const query = 'INSERT INTO Queja (Tipo_Queja, id_Museo) VALUES (?, ?)'
    const [result] = await connectionMySQL.execute(query, [ Tipo_Queja, id_Museo])
    return { mensaje: 'Queja creada con éxito', id_Queja: result.insertId }
    }
}