// Verificar carga del JS
console.log('connect_login_Admin.js cargado')

document.addEventListener('DOMContentLoaded', async function () {
  console.log('DOM Cargado')

  const loginForm = document.getElementById('login')

  if (loginForm) {
    loginForm.addEventListener('submit', async function (event) {
      event.preventDefault()

      // Obtener datos de formulario
      const email = document.getElementById('email').value
      const password = document.getElementById('password').value;
      console.log("Datos de los campos:"+ email, password);
      // Checar objeto a enviar
      try {
        console.log('Realizando la petición...')

        // Petición asíncrona con await
        const response = await fetch('http://localhost:1234/api/authenticatorAdmin/loginAdmin', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            Correo: email,
            Contrasena: password
        })
      })
        console.log('Respuesta del servidor recibida')

        // Verificar si la respuesta tiene el formato JSON
        if (response.ok) {
          // Esperar respuesta JSON
          const json = await response.json()
          console.log('Respuesta JSON recibida:', json)
            window.location.href = '/inicioAdmin'
        } else {
          console.error('Error en la respuesta del servidor. Código:', response.status)
        }
      } catch (error) {
        console.error('Error detectado:', error)
      }
    })
  } else {
    console.error('El formulario no se encontró. Verifica la existencia del elemento con id "loginForm".')
  }
})
