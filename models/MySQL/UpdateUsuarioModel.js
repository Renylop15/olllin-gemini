// UpdateUsuarioModel.js
import { connectionMySQL } from '../../helpers/connectionMySQL.js';

export class UpdateUsuarioModel {
    
    static async actualizarFechaNacimiento({ id, Fecha_Nacimiento }) {
        try {
            await connectionMySQL.query(
                'UPDATE usuario_turista SET Fecha_Nacimiento = ? WHERE id = ?',
                [Fecha_Nacimiento, id]
            );
        } catch (error) {
            throw new Error('Error al actualizar la fecha de nacimiento: ' + error.message);
        }
    }
}
