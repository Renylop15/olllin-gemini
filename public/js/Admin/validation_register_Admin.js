document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('loginFormRegister');

    form.addEventListener('submit', async function (event) {
        event.preventDefault();
        if (validateForm()) {
            try {
                const correo = document.getElementById('email').value;
                const contrasena = document.getElementById('password').value;
                const museumField = document.getElementById('Museos');
                const museo = museumField.value;
                console.log(museo)

                const res = await fetch('http://localhost:1234/api/authenticatorAdmin/registroA/usuarioadmin', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        Correo: correo,
                        Contrasena: contrasena,
                        Museo: museo
                    })
                });
                
                const resultado = await res.json();

                if (resultado.redirect) {
                    handleSuccessfulAccountCreation(resultado.redirect);
                } else {
                    console.log("error")
                    showAlert(resultado.message, 'error');
                }
            } catch (error) {
                console.log("error")
                showAlert(error, 'error');
            }
        }
    });

    function validateForm() {
        // Obtener los valores de los campos

        const email = document.getElementById('email');
        const password = document.getElementById('password');
        const passwordRE = document.getElementById('passwordRE');
        const museumField = document.getElementById('Museos');
        const museum = museumField.value;
        


        if(email.value.trim() === ''){
            showAlert('El correo electrónico no ha sido llenado', 'error');
            highlightInvalidField(email);
            return false;
        } else {
            removeHighlight(email);
        }

        if(!isValidEmail(email.value.trim())){
            showAlert('Correo electrónico mal formado', 'error');
            highlightInvalidField(email);
            return false;
        } else {
            removeHighlight(email);
        }

        if(password.value === ''){
            showAlert('La contraseña no ha sido llenada', 'error');
            highlightInvalidField(password);
            return false;
        } else {
            removeHighlight(password);
        }

        if(passwordRE.value === ''){
            showAlert('Confirma tu contraseña', 'error');
            highlightInvalidField(passwordRE);
            return false;
        } else {
            removeHighlight(passwordRE);
        }

        if (password.value !== passwordRE.value) {
            showAlert('Contraseñas no coinciden', 'error');
            highlightInvalidField(password);
            highlightInvalidField(passwordRE);
            return false;
        }

        if(museum.trim() === ''){
            showAlert('No se ha seleccionado ningun museo', 'error');
            highlightInvalidField(museumField);
            return false;
        } else {
            removeHighlight(museumField);
        }

        return true;
    }

    function isValidEmail(email) {
        return /\S+@\S+\.\S+/.test(email);
    }

    function showAlert(message, icon) {
        Swal.fire({
            icon: icon,
            title: icon.charAt(0).toUpperCase() + icon.slice(1),
            text: message,
        });
    }

    function highlightInvalidField(field) {
        field.style.borderColor = 'red';
    }

    function removeHighlight(field) {
        field.style.borderColor = ''; // Reset to default
    }

    function handleSuccessfulAccountCreation(redirectUrl) {
        Swal.fire({
            icon: 'success',
            title: 'Felicidades, cuenta creada!',
            text: 'Se ha enviado un correo de verificación a tu dirección de email. Por favor, revisa tu bandeja de entrada.',
        }).then((result) => {
            if (result.isConfirmed) {
                window.location.href = redirectUrl;
            }
        });
    }
});
