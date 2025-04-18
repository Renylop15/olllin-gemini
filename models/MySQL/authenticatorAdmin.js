import bcryptjs from 'bcryptjs'
import { UsuarioAdminModel } from '../MySQL/usuarioAdmin.js'
import { connectionMySQL } from '../../helpers/connectionMySQL.js'

const usuarioAdminModel = UsuarioAdminModel

export class AuthenticatorAdminModel {
  static async registrarUsuarioAdmin ({ entrada }) {
    const {
    Correo, Contrasena, Museo: museo
    } = entrada

    const usuarioAdminPorCorreo = await usuarioAdminModel.obtenerUsuarioAdminPorCorreo(Correo)

    if (usuarioAdminPorCorreo !== false) return 'Ya existe un usuario con ese correo'

    const salt = await bcryptjs.genSalt(10)
    const hashContrasena = await bcryptjs.hash(Contrasena, salt)

    try {
      await connectionMySQL.query(
          `insert into administrador (Correo, Contrasena, id_Museo) 
            values(?, ?, ?);`,
          [Correo, hashContrasena,museo]
      )
    } catch (error) {
      console.log("error")
      throw new Error(error)
      // throw new Error('Error creating administrador');
    }

    const usuarioAdminCreado = await usuarioAdminModel.obtenerUsuarioAdminPorCorreo(Correo)

    return usuarioAdminCreado
  }

  static async loginAdmin ({ entrada }) {
    const { Correo, Contrasena } = entrada
    console.log("Datos que traigo" + entrada.Contrasena, entrada.Correo)

    const usuarioAdmin = await usuarioAdminModel.obtenerUsuarioAdminPorCorreo(Correo)
    console.log("Datos de Consulta" + usuarioAdmin.Contrasena + ', '+  usuarioAdmin.Correo)
    if (usuarioAdmin === false) return 'Usuario no encontrado'

    const loginCorrecto = await bcryptjs.compare(Contrasena, usuarioAdmin.Contrasena)

    if (!loginCorrecto) return 'La contraseña del usuario es incorrecta'

    //if (usuarioAdmin.Estado_Cuenta === 'N') return 'Para iniciar sesión debes verificar tu cuenta de correo'

    return usuarioAdmin
  }

  /*static async verificarCuenta (Correo) {
    try {
      const usuarioTurista = await usuarioAdminModel.obtenerUsuarioAdminPorCorreo(Correo)

      if (usuarioTurista.length === false) return 'Usuario no encontrado'

      await connectionMySQL.query(
        'Update usuario_turista set Estado_Cuenta = "Y" where Correo = ?;',
        [Correo]
      )

      const usuarioVerificado = await usuarioAdminModel.obtenerUsuarioAdminPorCorreo(Correo)

      return usuarioVerificado
    } catch (error) {
      return error
    }
  }*/

  static async olvidarContrasena (Correo) {
    try {
      const usuarioAdmin = await usuarioAdminModel.obtenerUsuarioAdminPorCorreo(Correo)

      if (usuarioAdmin.length === false) return 'Usuario no registrado en la base de datos'

      return usuarioAdmin
    } catch (error) {
      return error
    }
  }

  static async establecerNuevaContrasena ({ entrada }) {
    const { Correo, Contrasena } = entrada
    try {
      const usuarioAdmin = await usuarioAdminModel.obtenerUsuarioAdminPorCorreo(Correo)

      if (usuarioAdmin.length === false) return 'Usuario no registrado en la base de datos'

      const salt = await bcryptjs.genSalt(10)
      const hashContrasena = await bcryptjs.hash(Contrasena, salt)

      await connectionMySQL.query(
        'Update administrador set Contrasena = ? where Correo = ?;',
        [hashContrasena, Correo]
      )

      const usuarioAdminModificado = await usuarioAdminModel.obtenerUsuarioAdminPorCorreo(Correo)

      return usuarioAdminModificado
    } catch (error) {
      return error
    }
  }
}
