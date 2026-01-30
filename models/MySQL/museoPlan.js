import { connectionMySQL } from '../../helpers/connectionMySQL.js'

export class MuseoPlanModel {
  static async obtenerLugaresPorItinerario (idPlan) {
    const [museosDePlan] = await connectionMySQL.query(`select 
id_Plan_Museo as ID, 
plan_visita.id_Plan as "ID Plan", 
plan_visita.Nombre as Plan, 
plan_museo.Estado as "Estado Museo", 
plan_visita.fecha_Creacion as fechaCreacion, 
museo.id_Museo as "ID MUSEO", 
Posicion as "Posición en itinerario", 
MetodoTransporte as "Metodo de transporte",
JSON_UNQUOTE(JSON_EXTRACT(museo.Informacion_JSON, "$.HorariosByDay.Lunes[0].HorarioIn")) AS HoraApertura_Lunes,
JSON_UNQUOTE(JSON_EXTRACT(museo.Informacion_JSON, "$.HorariosByDay.Lunes[0].HorarioOut")) AS HoraCierre_Lunes,
JSON_UNQUOTE(JSON_EXTRACT(museo.Informacion_JSON, "$.HorariosByDay.Martes[0].HorarioIn")) AS HoraApertura_Martes,
JSON_UNQUOTE(JSON_EXTRACT(museo.Informacion_JSON, "$.HorariosByDay.Martes[0].HorarioOut")) AS HoraCierre_Martes,
JSON_UNQUOTE(JSON_EXTRACT(museo.Informacion_JSON, "$.HorariosByDay.Miércoles[0].HorarioIn")) AS HoraApertura_Miércoles,
JSON_UNQUOTE(JSON_EXTRACT(museo.Informacion_JSON, "$.HorariosByDay.Miércoles[0].HorarioOut")) AS HoraCierre_Miércoles,
JSON_UNQUOTE(JSON_EXTRACT(museo.Informacion_JSON, "$.HorariosByDay.Jueves[0].HorarioIn")) AS HoraApertura_Jueves,
JSON_UNQUOTE(JSON_EXTRACT(museo.Informacion_JSON, "$.HorariosByDay.Jueves[0].HorarioOut")) AS HoraCierre_Jueves,
JSON_UNQUOTE(JSON_EXTRACT(museo.Informacion_JSON, "$.HorariosByDay.Viernes[0].HorarioIn")) AS HoraApertura_Viernes,
JSON_UNQUOTE(JSON_EXTRACT(museo.Informacion_JSON, "$.HorariosByDay.Viernes[0].HorarioOut")) AS HoraCierre_Viernes,
JSON_UNQUOTE(JSON_EXTRACT(museo.Informacion_JSON, "$.HorariosByDay.Sábado[0].HorarioIn")) AS HoraApertura_Sábado,
JSON_UNQUOTE(JSON_EXTRACT(museo.Informacion_JSON, "$.HorariosByDay.Sábado[0].HorarioOut")) AS HoraCierre_Sábado,
JSON_UNQUOTE(JSON_EXTRACT(museo.Informacion_JSON, "$.HorariosByDay.Domingo[0].HorarioIn")) AS HoraApertura_Domingo,
JSON_UNQUOTE(JSON_EXTRACT(museo.Informacion_JSON, "$.HorariosByDay.Domingo[0].HorarioOut")) AS HoraCierre_Domingo
from plan_museo 
INNER JOIN museo ON plan_museo.id_Museo = museo.id_Museo 
INNER JOIN plan_visita ON plan_museo.id_Plan = plan_visita.id_Plan 
where plan_museo.id_Plan = ? 
order by Posicion desc`, [idPlan])

    console.log(museosDePlan)

    return museosDePlan
  }

    static async obtenerLugarItinerarioPorIdMuseo ({entrada}) {
      const{
        id_Museo:idMuseo, id_Plan:idPlan
      }=entrada
    const [museosDePlan] = await connectionMySQL.query('SELECT `id_Plan_Museo`, `id_Museo`, `id_Plan`, `Posicion`, `MetodoTransporte`, `Estado` FROM `plan_museo` WHERE id_Plan=? and id_Museo =?', [idPlan,idMuseo])

  if (museosDePlan.length === 0) return false

    return museosDePlan
  }

  static async obtenerLugarItinerarioPorId (idMuseoPlan) {
    const [museoPlan] = await connectionMySQL.query('select * from plan_museo where id_Plan_Museo = ?;', [idMuseoPlan])
    if (museoPlan.length === 0) return false

    return museoPlan[0]
  }

  static async obtenerPrimerLugarItinerarioSinVisitar (idPlan) {
    const [museoPlan] = await connectionMySQL.query('select id_Plan_Museo as ID, plan_visita.Nombre as Plan, plan_museo.Estado as "Estado Museo", museo.id_Museo as "ID MUSEO", Posicion as "Posición en itinerario", MetodoTransporte as "Metodo de transporte" from plan_museo INNER JOIN museo ON plan_museo.id_Museo = museo.id_Museo INNER JOIN plan_visita ON plan_museo.id_Plan = plan_visita.id_Plan where plan_museo.id_Plan = ? AND plan_museo.Estado = "S" order by Posicion desc', [idPlan])

    if (museoPlan.length === 0) return false

    return museoPlan[0]
  }

  static async crearLugarItinerario ({ entrada }) {
    const {
      id_Museo: idMuseo, id_Plan: idPlan, MetodoTransporte
    } = entrada

    try {
      const [museosPlan] = await connectionMySQL.query('select * from plan_museo where id_Plan = ? order by Posicion desc;',[idPlan])
      let establecerPosicion = 0
      if (museosPlan.length !== 0) {
        establecerPosicion = museosPlan[0].Posicion + 1
      }

      await connectionMySQL.query('insert into plan_museo (id_Museo, id_Plan, MetodoTransporte, Posicion) values(?, ?, ?, ?);', [idMuseo, idPlan, MetodoTransporte, establecerPosicion])
    } catch (error) {
      throw new Error(error)
    }

    return 'Museo en Plan creado con éxito'
  }

  static async eliminarLugarItinerario (idMuseoPlan) {
    try {
      await connectionMySQL.query('delete from plan_museo where id_Plan_Museo = ?', [idMuseoPlan])
    } catch (error) {
      throw new Error(error)
    }

    return 'Museo en  Plan eliminado con éxito'
  }

  static async editarLugarItinerario ({ entrada }) {
    const {
      id_Plan_Museo: idMuseoPlan, MetodoTransporte, Posicion
    } = entrada

    try {
      await connectionMySQL.query('Update plan_museo set Posicion = ?, MetodoTransporte = ? where id_Plan_Museo = ?', [Posicion, MetodoTransporte, idMuseoPlan])
    } catch (error) {
      throw new Error(error)
    }

    return 'Museo en plan actualizado con éxito'
  }

  static async editarEstadoLugarItinerario ({ entrada }) {
    const {
      id_Plan_Museo: idMuseoPlan, Estado
    } = entrada

    try {
      await connectionMySQL.query('Update plan_museo set Estado = ? where id_Plan_Museo = ?', [Estado, idMuseoPlan])
    } catch (error) {
      throw new Error(error)
    }

    return 'Estado del Museo en Plan actualizado con éxito'
  }
}
