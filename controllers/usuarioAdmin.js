export class UsuarioAdminController {
    constructor (Modelos) {
      this.usuarioAdminModel = Modelos.UsuarioAdminModel
    }
  
    obtenerTodosLosAdmins = async (req, res) => {
      const usuariosAdmins = await this.usuarioAdminModel.obtenerTodosLosAdmins()
      res.json(usuariosAdmins)
    }
  
    obtenerUsuarioAdminPorCorreo = async (req, res) => {
      const { Correo } = req.params
  
      const usuarioAdmin = await this.usuarioAdminModel.obtenerUsuarioAdminPorCorreo(Correo)
  
      if (usuarioAdmin) return res.json(usuarioAdmin)
  
      res.status(404).json({ message: 'Usuario admin no encontrado' })
    }
  
    obtenerUsuarioAdminPorId = async (req, res) => {
      const { id } = req.params
  
      const usuarioAdminid = await this.usuarioAdminModel.obtenerUsuarioAdminPorId(id)
  
      if (usuarioAdminid) return res.json(usuarioAdminid)
  
      res.status(404).json({ message: 'Usuario admin no encontrado' })
    }
    
    cambiarContraseña = async (req, res) => {
      const usuarioEditado = await this.usuarioAdminModel.cambiarContraseña({ entrada: req.body })
  
      if (typeof usuarioEditado === 'string') {
        return res.send({ status: 401, error: usuarioEditado })
      }
  
      res.send({ status: 201, message: `Usuario ${usuarioEditado.Nombre} editado con éxito` })
    }
  
  actualizarCorreo = async (req, res) => {
    const updateEmail = await this.usuarioAdminModel.actualizarCorreo({ entrada: req.body });
    if (typeof updateEmail === 'string') {
        return res.send({ status: 401, error: updateEmail });
    }
    res.send({status:201, message: `Usuario ${updateEmail.Nombre} actualizado con éxito` });
  }
  }
  