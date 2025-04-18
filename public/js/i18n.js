// js/i18n.js
const translations = {
    es: {
      title:                  "Inicio de Sesión",
      label_select_lang:      "Idioma:",
      heading:                "Accede a tu cuenta",
      email_placeholder:      "Correo electrónico",
      password_placeholder:   "Contraseña",
      link_recover:           "No recuerdo mi contraseña",
      text_no_account:        "¿No tienes una cuenta?",
      button_register:        "Regístrate",
      button_next:            "Siguiente"
    },
    en: {
      title:                  "Sign In",
      label_select_lang:      "Language:",
      heading:                "Access your account",
      email_placeholder:      "Email address",
      password_placeholder:   "Password",
      link_recover:           "I forgot my password",
      text_no_account:        "Don't have an account?",
      button_register:        "Register",
      button_next:            "Next"
    },
    it: {
        title:                  "Accesso all’account",
        label_select_lang:      "Lingua:",
        heading:                "Accedi al tuo account",
        email_placeholder:      "Indirizzo email",
        password_placeholder:   "Password",
        link_recover:           "Password dimenticata?",
        text_no_account:        "Non hai un account?",
        button_register:        "Registrati",
        button_next:            "Avanti"
      },
      fr: {
        title:                  "Connexion à votre compte",
        label_select_lang:      "Langue :",
        heading:                "Accédez à votre compte",
        email_placeholder:      "Adresse e‑mail",
        password_placeholder:   "Mot de passe",
        link_recover:           "Mot de passe oublié ?",
        text_no_account:        "Vous n’avez pas de compte ?",
        button_register:        "Inscrivez‑vous",
        button_next:            "Suivant"
      }
  };
  
  const defaultLang = 'es';
  
  function applyTranslations(lang) {
    document.documentElement.lang = lang;
  
    // Text elements: data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (translations[lang][key]) {
        el.innerText = translations[lang][key];
      }
    });
  
    // Placeholder attributes: data-i18n-placeholder
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (translations[lang][key]) {
        el.setAttribute('placeholder', translations[lang][key]);
      }
    });
  
    // Título del documento
    if (translations[lang].title) {
      document.title = translations[lang].title;
    }
  }
  
  function initI18n() {
    const select = document.getElementById('lang-select');
    // Carga desde localStorage o usa default
    const saved = localStorage.getItem('lang') || defaultLang;
    select.value = saved;
    applyTranslations(saved);
  
    // Cuando el usuario cambia de idioma
    select.addEventListener('change', () => {
      const newLang = select.value;
      localStorage.setItem('lang', newLang);
      applyTranslations(newLang);
    });
  }
  
  document.addEventListener('DOMContentLoaded', initI18n);
  