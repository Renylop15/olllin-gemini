export class EventoController {
  constructor (Modelos) {
    this.eventoModel = Modelos.EventoModel
  }

  obtenerDescripcionEvento = async (req, res) => {
    const eventos = await this.eventoModel.obtenerDescripcionEvento(req.body.id_Evento)
    res.json(eventos)
  }

  obtenerMuseosPorEvento = async (req, res) => {
    const eventos = await this.eventoModel.obtenerMuseosPorEvento(req.body.id_Evento)
    res.json(eventos)
  }
}