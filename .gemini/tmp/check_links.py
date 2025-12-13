import os
import re

def check_html_files(start_path):
    for root, dirs, files in os.walk(start_path):
        for file in files:
            if file.endswith(".html"):
                filepath = os.path.join(root, file)
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()

                issues = []
                # 1. Check for header placeholder
                if not re.search(r'<div\s+id="header-placeholder">\s*</div>', content, re.IGNORECASE):
                    issues.append("Missing header placeholder")

                # 2. Check for footer placeholder
                if not re.search(r'<div\s+id="footer-placeholder">\s*</div>', content, re.IGNORECASE):
                    issues.append("Missing footer placeholder")

                # 3. & 4. Check for loader scripts
                is_in_pages = 'Pages' in root
                expected_header_loader_path = "../js/headerLoader.js" if is_in_pages else "js/headerLoader.js"
                expected_footer_loader_path = "../js/footerLoader.js" if is_in_pages else "js/footerLoader.js"
                
                if not re.search(f'<script\s+src="{expected_header_loader_path}"></script>', content, re.IGNORECASE):
                    issues.append(f"Missing or incorrect headerLoader script tag. Expected: <script src='{expected_header_loader_path}'></script>")
                
                if not re.search(f'<script\s+src="{expected_footer_loader_path}"></script>', content, re.IGNORECASE):
                    issues.append(f"Missing or incorrect footerLoader script tag. Expected: <script src='{expected_footer_loader_path}'></script>")

                # 5. Check for hardcoded header/footer
                if re.search(r'<header.*>', content, re.IGNORECASE) and not 'header.html' in file:
                    issues.append("Contains hardcoded <header> tag")
                
                if re.search(r'<footer.*>', content, re.IGNORECASE) and not 'footer.html' in file:
                    issues.append("Contains hardcoded <footer> tag")
                
                if issues:
                    print(f"File: {filepath}")
                    for issue in issues:
                        print(f"  - {issue}")
                    print("-" * 20)

check_html_files('JCC')
