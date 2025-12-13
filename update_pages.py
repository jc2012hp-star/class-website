
import os
import re

# The new registration form HTML, copied from index.html
new_reg_form_html = """
    <div id="registration-container" class="registration-container">
        <form id="student-registration-form" class="registration-form">
            <div class="form-logo">
                <img src="images/logo.png" alt="JCC Logo">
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
"""

def find_html_files(directory):
    html_files = []
    for root, _, files in os.walk(directory):
        for file in files:
            if file.endswith(".html"):
                html_files.append(os.path.join(root, file))
    return html_files

def update_registration_form(file_path, new_html):
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Regex to find the existing registration container div
        # It handles variations and potential whitespace issues
        pattern = re.compile(r'<div id="registration-container".*?>.*?</div>', re.DOTALL)
        
        if pattern.search(content):
            # If the container exists, replace it
            new_content = pattern.sub(new_html, content, 1)
            print(f"Updated registration form in: {file_path}")
        else:
            # If the container doesn't exist, try to insert it before the footer placeholder
            insertion_point = re.search(r'<div id="footer-placeholder"></div>', content)
            if insertion_point:
                new_content = content[:insertion_point.start()] + new_html + content[insertion_point.start():]
                print(f"Inserted registration form in: {file_path}")
            else:
                print(f"Could not find an insertion point in: {file_path}. Skipping.")
                return

        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)

    except Exception as e:
        print(f"Error processing {file_path}: {e}")

def main():
    jcc_dir = 'jcc.com'
    html_files = find_html_files(jcc_dir)
    
    # Exclude index.html since it's the source
    html_files = [f for f in html_files if os.path.basename(f) != 'index.html']
    
    for file_path in html_files:
        update_registration_form(file_path, new_reg_form_html)

if __name__ == "__main__":
    main()
