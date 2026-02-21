import { connectionMySQL } from '../../helpers/connectionMySQL.js'

export class MuseoModel {
  static async obtenerTodosLosLugares () {
    const [museos] = await connectionMySQL.query(`select 
    id_Museo as "ID MUSEO", 
    Nombre as NombreMuseo,   
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.Municipio")) AS Municipio,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON, "$.HorariosByDay.Lunes[0].HorarioIn")) AS HorarioIn_Lunes,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON, "$.HorariosByDay.Lunes[0].HorarioOut")) AS HorarioOut_Lunes,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON, "$.HorariosByDay.Martes[0].HorarioIn")) AS HorarioIn_Martes,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON, "$.HorariosByDay.Martes[0].HorarioOut")) AS HorarioOut_Martes,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON, "$.HorariosByDay.Miércoles[0].HorarioIn")) AS HorarioIn_Miercoles,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON, "$.HorariosByDay.Miércoles[0].HorarioOut")) AS HorarioOut_Miercoles,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON, "$.HorariosByDay.Jueves[0].HorarioIn")) AS HorarioIn_Jueves,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON, "$.HorariosByDay.Jueves[0].HorarioOut")) AS HorarioOut_Jueves,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON, "$.HorariosByDay.Viernes[0].HorarioIn")) AS HorarioIn_Viernes,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON, "$.HorariosByDay.Viernes[0].HorarioOut")) AS HorarioOut_Viernes,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON, "$.HorariosByDay.Sábado[0].HorarioIn")) AS HorarioIn_Sabado,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON, "$.HorariosByDay.Sábado[0].HorarioOut")) AS HorarioOut_Sabado,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON, "$.HorariosByDay.Domingo[0].HorarioIn")) AS HorarioIn_Domingo,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON, "$.HorariosByDay.Domingo[0].HorarioOut")) AS HorarioOut_Domingo, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.HorariosOtros")) AS OtrosHorarios, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.CostosByLabel.Entrada general")) AS EntradaGeneral, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.CostosByLabel.Admisión general")) AS AdmisionGeneral, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.CostosByLabel.Abierto al público")) AS AbiertoPublico, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.CostosByLabel.Entrada libre")) AS EntradaLibre, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.CostosByLabel.Entrada gratuita")) AS EntradaGratuita, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.CostosByLabel.acceso es gratuito")) AS AccesoGratuito, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.CostosByLabel.entrada es gratuita")) AS EntradaesGratuita, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.CostosByLabel.gratuita")) AS Gratuita, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.CostosByLabel.libre")) AS Libre,
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.CostosOtros")) AS OtrosCostos, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.Secciones.Datos generales")) AS DatosGenerales, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.Secciones.Salas de exhibición")) AS SalasExhibicion, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.Secciones.Salas de exhibición temporales")) AS SalasExhibicionTemporales, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.Secciones.Servicios")) AS Servicios, 
    JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.Secciones.Fecha de fundación")) AS FechaFundacion,
    Latitud,
    Longitud
    FROM museo where Estado = "OP" 
    ORDER BY JSON_UNQUOTE(JSON_EXTRACT(Informacion_JSON,"$.Municipio")) ASC;`)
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
