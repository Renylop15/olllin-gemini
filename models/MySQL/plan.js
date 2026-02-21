import { connectionMySQL } from '../../helpers/connectionMySQL.js'

export class PlanModel {
  static async obtenerItinerariosPorTurista (idTurista) {
    const [planes] = await connectionMySQL.query('select id_Plan as ID, usuario_turista.Nombre as Turista, plan_visita.Nombre, plan_visita.Duracion, plan_visita.fecha_Creacion,  plan_visita.Estado from plan_visita INNER JOIN usuario_turista ON plan_visita.id_Turista = usuario_turista.id where plan_visita.id_Turista = ? AND plan_visita.Estado != "F"', [idTurista])

    return planes
  }

  static async obtenerItinerariosFinalizados (idTurista) {
    const [planes] = await connectionMySQL.query('select id_Plan as ID, usuario_turista.Nombre as Turista, plan_visita.Nombre, plan_visita.Duracion, plan_visita.fecha_Creacion,  plan_visita.Estado from plan_visita INNER JOIN usuario_turista ON plan_visita.id_Turista = usuario_turista.id where plan_visita.id_Turista = ? AND plan_visita.Estado = "F"', [idTurista])

    return planes
  }

  static async obtenerItinerarioPorId (idPlan) {
    const [plan] = await connectionMySQL.query('select * from plan_visita where id_Plan = ?;', [idPlan])
    if (plan.length === 0) return false

    return plan[0]
  }

  static async crearItinerario ({ entrada }) {
    const {
      id_Turista: idTurista, Nombre
    } = entrada

    try {
      const [planesExistentes] = await connectionMySQL.query(
      'SELECT id_Plan FROM plan_visita WHERE id_Turista = ? AND Nombre = ?',
      [idTurista, Nombre]
    );

    if (planesExistentes.length > 0) {
      // Ya existe: devuelve el id existente
      return {
        mensaje: 'El plan ya existía, se reutilizó.',
        id_Plan: planesExistentes[0].id_Plan
      };
    }
      const [resultado] = await connectionMySQL.query('insert into plan_visita (id_Turista, Nombre) values(?, ?);', [idTurista, Nombre])
    return {
      mensaje: 'Plan de Visita creado con éxito',
      id_Plan: resultado.insertId
    };
  } catch (error) {
      throw new Error(error)
    }
  }

  static async eliminarItinerario (idPlan) {
    try {
      await connectionMySQL.query('delete from plan_visita where id_Plan = ?', [idPlan])
    } catch (error) {
      throw new Error(error)
    }

    return 'Plan de Visita eliminado con éxito'
  }

  static async editarEstadoItinerario ({ entrada }) {
    const {
      id_Plan: idPlan, Estado
    } = entrada

    try {
      await connectionMySQL.query('Update plan_visita set Estado = ? where id_Plan = ?', [Estado, idPlan])
    } catch (error) {
      throw new Error(error)
    }

    return 'Estado del Plan de Visita actualizado con éxito'
  }
}
