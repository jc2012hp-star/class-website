// js/translate.js

const translations = {
    en: {},
    hi: {}
};

let currentLanguage = localStorage.getItem('currentLanguage') || 'en'; // Default to English

/**
 * Loads translation JSON files.
 * @param {string} pathPrefix - The relative path prefix to the js directory.
 */
async function loadTranslations(pathPrefix) {
    try {
        const enResponse = await fetch(`${pathPrefix}js/en.json`);
        translations.en = await enResponse.json();

        const hiResponse = await fetch(`${pathPrefix}js/hi.json`);
        translations.hi = await hiResponse.json();

        console.log("Translations loaded:", translations);
    } catch (error) {
        console.error("Error loading translations:", error);
    }
}

/**
 * Applies translations to elements with data-lang-key attribute.
 */
function applyTranslations() {
    const elements = document.querySelectorAll('[data-lang-key]');
    elements.forEach(element => {
        const key = element.getAttribute('data-lang-key');
        if (translations[currentLanguage] && translations[currentLanguage][key]) {
            // Special handling for placeholder attributes in input fields
            if (element.tagName === 'INPUT' && element.hasAttribute('placeholder')) {
                element.setAttribute('placeholder', translations[currentLanguage][key]);
            }
            else {
                // For all other elements, use innerHTML to correctly render any HTML (e.g., icons)
                element.innerHTML = translations[currentLanguage][key];
            }
        }
    });

    // Update specific hardcoded text if necessary (e.g., in registration form)
    // Example: This should ideally also use data-lang-key
    // const regFormTitle = document.querySelector('#registration-container h3');
    // if (regFormTitle && translations[currentLanguage]['reg_form_title']) {
    //     regFormTitle.textContent = translations[currentLanguage]['reg_form_title'];
    // }
}

/**
 * Initializes the language switcher and applies initial translations.
 * @param {string} pathPrefix - The relative path prefix to the js directory.
 */
function initializeLanguageSwitcher(pathPrefix) {
    const languageSwitcher = document.getElementById('language-switcher');

    if (languageSwitcher) {
        // Set the switcher to the current language
        languageSwitcher.value = currentLanguage;

        languageSwitcher.addEventListener('change', (event) => {
            currentLanguage = event.target.value;
            localStorage.setItem('currentLanguage', currentLanguage);
            applyTranslations();
        });
    }

    // Load translations and then apply them
    loadTranslations(pathPrefix).then(() => {
        applyTranslations();
    });
}
