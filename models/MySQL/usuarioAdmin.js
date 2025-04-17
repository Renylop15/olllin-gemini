import bcryptjs from 'bcryptjs'
import { connectionMySQL } from '../../helpers/connectionMySQL.js'

export class UsuarioAdminModel {
  static async obtenerTodosLosAdmins () {
    const [usuarioAdmin] = await connectionMySQL.query(
      'select id_Administrador, Correo, Contrasena, id_Museo from administrador;'
    )
    return usuarioAdmin
  }

  static async obtenerUsuarioAdminPorCorreo (Correo) {
    const [usuarioAdmin] = await connectionMySQL.query(
      'select * from administrador where Correo = ?;', [Correo]
    )

    if (usuarioAdmin.length === 0) return false
    return usuarioAdmin[0]
  }

  static async obtenerUsuarioAdminPorId (id) {
    const [usuarioAdmin] = await connectionMySQL.query(
      'select * from administrador where id_Administrador = ?;', [id]
    )

    if (usuarioAdmin.length === 0) return false
    return usuarioAdmin[0]
  }

  static async cambiarContraseña ({ entrada }) {
    const {
      id_Admin: idAdmin, Contrasena
    } = entrada

    const existeUsuario = await this.obtenerUsuarioAdminPorId(idAdmin)

    if (!existeUsuario) return 'El usuario no existe'

    const salt = await bcryptjs.genSalt(10)
    const hashContrasena = await bcryptjs.hash(Contrasena, salt)

    try {
      await connectionMySQL.query(
        'update administrador set contrasena = ? where id_Administrador = ?', [hashContrasena, idTurista]
      )

      const usuarioEditado = await this.obtenerUsuarioAdminPorId(idAdmin)
      console.log(usuarioEditado)
      return usuarioEditado
    } catch (error) {
      return error
    }
  }


static async actualizarCorreo({ entrada }) {
  const {
    id_Admin: idAdmin, Correo
  } = entrada
  const existeUsuario = await this.obtenerUsuarioAdminPorId(idAdmin)

  if (!existeUsuario) return 'El usuario no existe'

  try {
      await connectionMySQL.query(
          'UPDATE administrador SET Correo = ? WHERE id_Administrador = ?',
          [Correo, idTurista]
        );
          const usuarioEditado = await this.obtenerUsuarioAdminPorId(idAdmin)
          console.log(usuarioEditado)
          return usuarioEditado
      } catch (error) {
        return error
  }
}

}
