import os
import re

def resolve_path(base_file_path, relative_path):
    """Resolves a relative path to an absolute path on the filesystem."""
    # Handle paths that start with '/' (absolute path from root of jcc.com)
    if relative_path.startswith('/'):
        # Assuming jcc.com is the root of the website
        # And the script is run from the Project directory
        return os.path.normpath(os.path.join('jcc.com', relative_path.lstrip('/')))
    
    # Handle normal relative paths
    base_dir = os.path.dirname(base_file_path)
    return os.path.normpath(os.path.join(base_dir, relative_path))

def find_links_and_assets(content, file_path):
    """
    Finds all internal href (links) and src (assets) in the HTML content.
    Returns a list of (type, original_path, resolved_path, exists) tuples.
    """
    found_items = []
    
    # Regex to find href attributes in <link> and <a> tags
    # and src attributes in <img> and <script> tags
    # Excludes mailto:, tel:, # (anchor) and http(s):// (external) links
    patterns = {
        'link': r'<link[^>]+?href=["\'](?!https?://|mailto:|tel:)([^"\'#]+?)["\']',
        'anchor': r'<a[^>]+?href=["\'](?!https?://|mailto:|tel:|#)([^"\'#]+?)["\']',
        'script': r'<script[^>]+?src=["\'](?!https?://)([^"\'#]+?)["\']',
        'image': r'<img[^>]+?src=["\'](?!https?://|data:)([^"\'#]+?)["\']',
    }

    for item_type, pattern in patterns.items():
        for match in re.finditer(pattern, content, re.IGNORECASE):
            original_path = match.group(1)
            # Exclude empty paths
            if not original_path.strip():
                continue

            resolved_full_path = resolve_path(file_path, original_path)
            # Ensure the resolved path is within the jcc.com directory
            # This helps avoid checking system files or files outside the project.
            if not os.path.commonpath([os.path.abspath('jcc.com'), os.path.abspath(resolved_full_path)]) == os.path.abspath('jcc.com'):
                continue
            
            exists = os.path.exists(resolved_full_path)
            found_items.append((item_type, original_path, resolved_full_path, exists))
            
    return found_items


def check_html_file(file_path):
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        errors = []
        
        # Check for body tag
        body_match = re.search(r'<body.*?>.*?</body>', content, re.IGNORECASE | re.DOTALL)
        if not body_match:
            print(f"INFO: Skipping {file_path} (no body tag found).")
            return

        body_content = body_match.group(0)

        # 1. Check for header placeholder
        header_placeholder_match = re.search(r'<body.*?>\s*<div\s+id="header-placeholder"></div>', content, re.IGNORECASE | re.DOTALL)
        if not header_placeholder_match:
            errors.append("Header placeholder not found immediately after <body> tag.")

        # 2. Check for footer placeholder
        footer_placeholder_match = re.search(r'<div\s+id="footer-placeholder"></div>\s*</body>', content, re.IGNORECASE | re.DOTALL)
        if not footer_placeholder_match:
            errors.append("Footer placeholder not found immediately before </body> tag.")

        # 3. Check for loader script
        is_in_pages_dir = 'jcc.com' + os.sep + 'pages' in file_path
        expected_script_path = "../js/loader.js" if is_in_pages_dir else "js/loader.js"
        loader_script_regex = r'<script\s+src="' + re.escape(expected_script_path) + r'"></script>'
        
        if not re.search(loader_script_regex, content): # Check in full content, not just body
             errors.append(f"Loader script '{expected_script_path}' not found before </body>.")


        # 4. Check for hardcoded <header> or <footer> tags within the body
        if re.search(r'<header.*?</header>', body_content, re.IGNORECASE | re.DOTALL):
            errors.append("Found hardcoded <header> tag in body.")
        
        if re.search(r'<footer.*?</footer>', body_content, re.IGNORECASE | re.DOTALL):
            errors.append("Found hardcoded <footer> tag in body.")
            
        # 5. Check for broken internal links and missing assets
        links_and_assets = find_links_and_assets(content, file_path)
        for item_type, original_path, resolved_path, exists in links_and_assets:
            if not exists:
                errors.append(f"Missing {item_type}: '{original_path}' (resolved to '{resolved_path}')")


        if errors:
            print(f"--- ISSUES FOUND IN: {file_path} ---")
            for error in errors:
                print(f"  - {error}")
        else:
            print(f"OK: {file_path}")

    except Exception as e:
        print(f"--- ERROR processing {file_path}: {e} ---")

def main():
    target_dir = 'jcc.com'
    print(f"Starting check in directory: {os.path.abspath(target_dir)}")
    for root, _, files in os.walk(target_dir):
        for file in files:
            if file.endswith('.html'):
                # Skip known component files that aren't full pages
                if file.lower() in ['header.html', 'footer.html', 'chatbot.html', 'template.html']:
                    continue
                
                full_path = os.path.join(root, file)
                check_html_file(full_path)

if __name__ == '__main__':
    main()