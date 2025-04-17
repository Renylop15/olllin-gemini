/* eslint camelcase: "off" */

import z from 'zod'

const usuarioAdminEsquema = z.object({
  Correo: z.string({
    invalid_type_error: 'El correo debe ser una cadena de texto',
    required_error: 'El correo es un campo requerido'
  }).max(50).email(),
  Contrasena: z.string({
    invalid_type_error: 'La contraseña debe ser una cadena de texto',
    required_error: 'La contraseña es un campo requerido'
  }).max(60),
  Museo: z.string({
    invalid_type_error: 'El Id del museo debe ser una cadena de texto',
    required_error: 'El ID del museo es un campo requerido'
  }).max(27)
})

export function validarUsuarioAdmin (input) {
  return usuarioAdminEsquema.safeParse(input)
}
