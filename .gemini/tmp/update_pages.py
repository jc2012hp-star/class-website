import os
import glob

def update_script_tags(directory):
    for filepath in glob.glob(os.path.join(directory, '*.html')):
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()

        old_scripts = """<script src="../js/script.js"></script> 
    <script src="../js/headerLoader.js"></script>
    <script src="../js/footerLoader.js"></script>"""
        
        new_scripts = """<script src="../js/script.js"></script>
    <script src="../js/loader.js"></script>"""
        
        if old_scripts in content:
            content = content.replace(old_scripts, new_scripts)
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"Updated script tags in: {filepath}")

update_script_tags('JCC/Pages')
