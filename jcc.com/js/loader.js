document.addEventListener('DOMContentLoaded', function () {
    const isPagesDir = window.location.pathname.toLowerCase().includes('/pages/');
    const basePath = isPagesDir ? '../' : '';

    // Dynamically load form-style.css
    const linkElement = document.createElement('link');
    linkElement.rel = 'stylesheet';
    linkElement.href = basePath + 'css/form-style.css';
    document.head.appendChild(linkElement);

    loadComponent('header-placeholder', 'header.html', isPagesDir, basePath, () => {
        initializeLanguageSwitcher(basePath);
    });
    loadComponent('footer-placeholder', 'footer.html', isPagesDir, basePath, null);

    // Dynamically inject the registration form HTML
    const registrationFormHTML = `
<div id="registration-container" class="registration-container">
    <form id="student-registration-form" class="registration-form">
        <div class="form-logo">
            <img src="${basePath}images/logo.png" alt="JCC Logo">
        </div>
        <button type="button" id="close-reg-form-btn" class="close-btn">&times;</button>
        <h3 data-lang-key="reg_form_title_new">Start Your Journey to Success - Enroll Today!</h3>
        <p data-lang-key="reg_form_description">Fill out the form below to secure your spot in our transformative courses. Take the first step towards a brighter future!</p>
        
        <label for="reg-name" data-lang-key="reg_name_label">Name (नाम) *</label>
        <input type="text" id="reg-name" name="name" data-lang-key="reg_name_placeholder" placeholder="Enter your full name" required>
        
        <label for="reg-village" data-lang-key="reg_village_label">Village/City (गाँव/शहर) *</label>
        <input type="text" id="reg-village" name="village" data-lang-key="reg_village_placeholder" placeholder="Enter your village or city name" required>

        <label for="reg-phone" data-lang-key="reg_phone_label">Phone Number (फ़ोन नंबर) *</label>
        <input type="tel" id="reg-phone" name="phone" data-lang-key="reg_phone_placeholder" placeholder="Enter your 10-digit phone number" required>

        <label for="reg-email" data-lang-key="reg_email_label">Email (ईमेल) *</label>
        <input type="email" id="reg-email" name="email" data-lang-key="reg_email_placeholder" placeholder="Enter your email address" required>
        
        <!-- Honeypot Field for spam prevention -->
        <input type="text" name="website_url" style="display:none;">

        <label for="reg-course" data-lang-key="reg_course_label">Course (कोर्स) *</label>
        <select id="reg-course" name="course" required>
            <option value="" disabled selected data-lang-key="select_course">-- Select a Course -- *</option>
            <optgroup label="Digital Literacy" data-lang-key="reg_optgroup_digital_literacy">
                <option value="RS-CIT" data-lang-key="nav_rscit">RS-CIT</option>
            </optgroup>
            <optgroup label="Financial Accounting" data-lang-key="reg_optgroup_financial_accounting">
                <option value="RS-CFA" data-lang-key="nav_rscfa">RS-CFA</option>
                <option value="RS-CFA with Tally Certification" data-lang-key="nav_rscfa_tally">RS-CFA with Tally Certification</option>
                <option value="TallyProfessional" data-lang-key="tally_pro_title">TallyProfessional</option>
                <option value="RKCL Certified Tally Executive" data-lang-key="nav_tally_executive">Tally Executive</option>
            </optgroup>
            <optgroup label="Communication Skills">
                <option value="Spoken English (Basic)" data-lang-key="nav_spoken_english_basic">Spoken English (Basic)</option>
                <option value="Spoken English (Advanced)" data-lang-key="nav_spoken_english_advanced">Spoken English (Advanced)</option>
                <option value="Personality Development" data-lang-key="nav_personality_development">Personality Development</option>
                <option value="Foreign Languages" data-lang-key="nav_foreign_languages">Foreign Languages</option>
            </optgroup>
            <optgroup label="Digital Marketing">
                <option value="Digital Marketing (Basic)" data-lang-key="nav_dm_basic">Digital Marketing (Basic)</option>
                <option value="Digital Marketing (Advanced)" data-lang-key="nav_dm_advanced">Digital Marketing (Advanced)</option>
            </optgroup>
            <optgroup label="Graphic & Web Designing">
                <option value="DeskTop Publishing (DTP)" data-lang-key="nav_dtp">DeskTop Publishing (DTP)</option>
                <option value="Graphic Designing (Basic)" data-lang-key="nav_gd_basic">Graphic Designing (Basic)</option>
            </optgroup>
            <optgroup label="Python Programming">
                <option value="Python Programming (Basic)" data-lang-key="nav_python_basic">Python Programming (Basic)</option>
                <option value="Python Programming (Advanced)" data-lang-key="nav_python_advanced">Python Programming (Advanced)</option>
            </optgroup>
            <optgroup label="Office Skills">
                <option value="Advanced Excel" data-lang-key="nav_advanced_excel">Advanced Excel</option>
                <option value="Microsoft Office Specialist" data-lang-key="nav_mos">Microsoft Office Specialist</option>
            </optgroup>
            <optgroup label="Teacher Training">
                <option value="BSTC" data-lang-key="nav_bstc">BSTC</option>
            </optgroup>
            <optgroup label="Steno">
                <option value="Steno (Hindi)" data-lang-key="nav_steno_hindi">Steno (Hindi)</option>
                <option value="Steno (English)" data-lang-key="nav_steno_english" disabled>Steno (English) (Coming Soon)</option>
            </optgroup>
        </select>
        <div class="captcha-container">
            <label for="reg-captcha" data-lang-key="reg_captcha_label">Security Check (सुरक्षा जांच) *</label>
            <span id="captcha-question"></span>
            <input type="number" id="reg-captcha" name="captcha" data-lang-key="reg_captcha_placeholder" placeholder="Answer" required>
            <button type="button" id="refresh-captcha-btn">Refresh</button>
        </div>
        <div id="form-error-message" style="color: red; margin-bottom: 15px;"></div>
        <button type="submit" class="btn btn--primary" data-lang-key="submit_reg">
            <span class="btn-text">Submit Registration</span>
            <span class="spinner" style="display: none;"></span>
        </button>
    </form>
    <div id="thank-you-message" class="thank-you-message" style="display: none;">
        <div class="success-icon"><i class="fas fa-check-circle"></i></div>
        <h3 data-lang-key="thank_you_title">Registration Successful!</h3>
        <p data-lang-key="thank_you_text">Thank you for registering. We're excited to have you with us!</p>
        <p data-lang-key="thank_you_contact">A confirmation has been sent to your email. Our team will contact you shortly with the next steps.</p>
        <p class="correction-info" data-lang-key="thank_you_correction">If you have any questions or need to make corrections, please <a href="mailto:jc2012hp@gmail.com">contact us</a>.</p>
        <p class="auto-close-text" data-lang-key="auto_close_text">This window will close automatically.</p>
    </div>
</div>
    `;
    document.body.insertAdjacentHTML('beforeend', registrationFormHTML);

    // Add event listener for the close button
    const closeBtn = document.getElementById('close-reg-form-btn');
    const regContainer = document.getElementById('registration-container');
    if (closeBtn && regContainer) {
        closeBtn.addEventListener('click', () => {
            regContainer.classList.remove('active');
        });
    }

        // Initialize captcha and form submission logic

        initializeCaptchaAndForm();

    // Event delegation for dynamically loaded elements
    document.addEventListener('click', function(e) {
        // --- "Register Now" Button Logic ---
        if (e.target.matches('#open-reg-form-btn')) {
            e.preventDefault();
            const regContainer = document.getElementById('registration-container');
            if (regContainer) {
                regContainer.classList.add('active');
                if (window.generateCaptcha) {
                    window.generateCaptcha();
                }
            }
        }

        // --- Close Registration Form Button Logic ---
        if (e.target.matches('#close-reg-form-btn')) {
            const regContainer = document.getElementById('registration-container');
            if (regContainer) {
                regContainer.classList.remove('active');
            }
        }
    });
});

    

    function loadComponent(elementId, filePath, isPagesDir, basePath, callback) {

        const placeholder = document.getElementById(elementId);

        if (!placeholder) return;

    

        fetch(basePath + filePath)

            .then(response => {

                if (!response.ok) throw new Error(`${filePath} not found.`);

                return response.text();

            })

            .then(data => {

                const tempDiv = document.createElement('div');

                tempDiv.innerHTML = data;

    

                if (isPagesDir) {

                    tempDiv.querySelectorAll('[href]').forEach(el => {

                        const href = el.getAttribute('href');

                        if (href && !href.startsWith('http') && !href.startsWith('#') && !href.startsWith('tel:') && !href.startsWith('mailto:')) {

                            if (href.startsWith('Pages/')) {

                                el.setAttribute('href', href.substring(6));

                            } else if (href.indexOf('/') === -1) {

                                el.setAttribute('href', basePath + href);

                            }

                        }

                    });

    

                    tempDiv.querySelectorAll('[src]').forEach(el => {

                        const src = el.getAttribute('src');

                        if (src && !src.startsWith('http') && !src.startsWith('data:')) {

                            el.setAttribute('src', basePath + src);

                        }

                    });

                }

    

                placeholder.innerHTML = tempDiv.innerHTML;

                if (elementId === 'footer-placeholder') {

                    console.log('Footer HTML content being inserted:', tempDiv.innerHTML);

                }

                if (callback) callback();

            })

            .catch(error => {

                console.error(`Error loading ${filePath}:`, error);

            });

    }

    

    // Function to handle registration form submission

    function handleRegistrationFormSubmission(event, regForm, thankYouMessage, errorMessageElement) {

        event.preventDefault(); // Prevent default form submission

    

        errorMessageElement.textContent = ''; // Clear previous errors

    

        // --- Form Validation ---

        const name = regForm.elements['name'].value;

        const village = regForm.elements['village'].value;

        const phone = regForm.elements['phone'].value;

                        const email = regForm.elements['email'].value;

                        const course = regForm.elements['course'].value;

                        const userAnswer = regForm.elements['captcha'] ? regForm.elements['captcha'].value : null;

                        const honeypot = regForm.elements['website_url'].value; // Honeypot field

                

                        // Email validation regex

                        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                        if (!emailRegex.test(email)) {

                            errorMessageElement.textContent = 'Please enter a valid email address.';

                            return;

                        }

    

        // Phone number validation (must be 10 digits)

        const phoneRegex = /^\d{10}$/;

        if (!phoneRegex.test(phone)) {

            errorMessageElement.textContent = 'Please enter a valid 10-digit phone number.';

            return;

        }

    

        // Captcha validation

        if (userAnswer !== null && parseInt(userAnswer, 10) !== window.captchaAnswer) {

            errorMessageElement.textContent = 'Incorrect captcha answer. Please try again.';

            if (window.generateCaptcha) {

                window.generateCaptcha(); // Generate a new captcha

            }

            return;

        }

    

        // Honeypot validation (if it's filled, it's a bot)

        if (honeypot) {

            errorMessageElement.textContent = 'Spam detected. Submission failed.';

            return;

        }

        // --- End of Validation ---

    

        // **महत्वपूर्ण:** आपको यहां अपनी Google Apps Script का URL डालना होगा।

        const scriptURL = 'https://script.google.com/macros/s/AKfycbxDeljMkakVAe-vTU4B7d4VYFo5zwvkdXMo0gWhCbX4mxU1o6V07tVBl57tnlnf-haeCA/exec'; // <-- इस लाइन को बदलें

        const submitButton = regForm.querySelector('button[type="submit"]');

        const buttonText = submitButton.querySelector('.btn-text');

        const spinner = submitButton.querySelector('.spinner');

    

        // Disable button and show spinner

        submitButton.disabled = true;

        buttonText.style.display = 'none';

        spinner.style.display = 'inline-block';

    

        fetch(scriptURL, { method: 'POST', body: new FormData(regForm)})

            .then(response => response.json())

            .then(data => {

                if (data.result === 'success') {

                    // सफल होने पर धन्यवाद संदेश दिखाएं

                    regForm.style.display = 'none';

                    thankYouMessage.style.display = 'flex';

                    // ADD THESE LINES for pop-up effect

                    thankYouMessage.style.position = 'absolute';

                    thankYouMessage.style.zIndex = '1001'; // Ensure it's above the form

                    thankYouMessage.style.top = '50%';

                    thankYouMessage.style.left = '50%';

                    thankYouMessage.style.transform = 'translate(-50%, -50%)'; // Center it

    

                    // कुछ सेकंड के बाद मॉडल को स्वचालित रूप से बंद करें

                    setTimeout(() => {

                        // अगली बार के लिए फॉर्म रीसेट करें

                        thankYouMessage.style.display = 'none'; // 1. Hides the thank you message

                        // REVERT THESE LINES

                        thankYouMessage.style.position = '';

                        thankYouMessage.style.zIndex = '';

                        thankYouMessage.style.top = '';

                        thankYouMessage.style.left = '';

                        thankYouMessage.style.transform = '';

                        regForm.reset(); // 2. Resets the form fields

                        regForm.style.display = 'block';

                        if (window.generateCaptcha) {

                            window.generateCaptcha(); // 3. Generates a new captcha

                        }

                        regContainer.classList.remove('active'); // 6. Closes the modal (last)

                    }, 4000);

                } else if (data.result === 'error' && data.message) {

                    // यदि कोई त्रुटि संदेश है, तो उसे दिखाएं (जैसे 'पहले से पंजीकृत')

                    errorMessageElement.textContent = data.message;

                    if (window.generateCaptcha) {

                        window.generateCaptcha(); // एक नया कैप्चा बनाएं

                    }

                } else {

                    // सामान्य त्रुटि

                    throw new Error(data.error || 'An unknown error occurred.');

                }

            })

            .catch(error => {

                console.error('Error!', error.message);

                errorMessageElement.textContent = 'An error occurred. Please try again.';

            })

            .finally(() => {

                // Re-enable button and hide spinner

                submitButton.disabled = false;

                buttonText.style.display = 'inline-block';

                spinner.style.display = 'none';

            });

    }

    

    function initializeCaptchaAndForm() {

        const regContainer = document.getElementById('registration-container');
        const regForm = document.getElementById('student-registration-form');
        const closeBtn = document.getElementById('close-reg-form-btn');
        const thankYouMessage = document.getElementById('thank-you-message');
        const errorMessageElement = document.getElementById('form-error-message');

        if (regForm && thankYouMessage && errorMessageElement) {
            // Generate captcha on load
            if (window.generateCaptcha) {
                window.generateCaptcha();
            }

            // Add event listener for close button
            if (closeBtn && regContainer) {
                closeBtn.addEventListener('click', () => {
                    regContainer.classList.remove('active');
                });
            }

            // Add event listener for clicking outside the form
            if (regContainer) {
                regContainer.addEventListener('click', (event) => {
                    if (event.target === regContainer) {
                        regContainer.classList.remove('active');
                    }
                });
            }

            // Add event listener for form submission
            regForm.addEventListener('submit', (event) => {
                handleRegistrationFormSubmission(event, regForm, thankYouMessage, errorMessageElement);
            });

            // Event listener for captcha refresh button
            const refreshCaptchaBtn = document.getElementById('refresh-captcha-btn');
            if (refreshCaptchaBtn && window.generateCaptcha) {
                refreshCaptchaBtn.addEventListener('click', window.generateCaptcha);
            }
        }
        console.log("Captcha and form submission initialization called.");
    }