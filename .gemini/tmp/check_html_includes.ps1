
$pagesDir = "jcc.com/pages"
$files = Get-ChildItem -Path $pagesDir -Filter *.html

$styleCss = '<link rel="stylesheet" href="../css/style.css">'
$headerCss = '<link rel="stylesheet" href="../css/header.css">'
$headerPlaceholder = '<div id="header-placeholder"></div>'
$footerPlaceholder = '<div id="footer-placeholder"></div>'
$translateScript = '<script src="../js/translate.js"></script>'
$scriptScript = '<script src="../js/script.js"></script>'
$loaderScript = '<script src="../js/loader.js"></script>'
$correctScripts = "$translateScript`n    $scriptScript`n    $loaderScript"

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content

    if ($content -notlike "*$styleCss*") {
        $content = $content -replace '</head>', "    $styleCss`n</head>"
    }
    if ($content -notlike "*$headerCss*") {
        $content = $content -replace '</head>', "    $headerCss`n</head>"
    }
    if ($content -notlike "*$headerPlaceholder*") {
        $content = [regex]::Replace($content, '(<body.*?>)', "$1`n    $headerPlaceholder", "IgnoreCase")
    }
    if ($content -notlike "*$footerPlaceholder*") {
        $content = $content -replace '</body>', "    $footerPlaceholder`n</body>"
    }

    $scriptsRegex = '(?s)(<script src="../js/translate.js"></script>.*)?(<script src="../js/script.js"></script>.*)?(<script src="../js/loader.js"></script>.*)?'
    $match = [regex]::Match($content, $scriptsRegex)

    if ($match.Success) {
        $allScripts = $match.Groups[0].Value
        if ($allScripts -ne $correctScripts) {
             # Remove existing script tags to avoid duplicates before adding the correct block
            $content = $content.Replace($translateScript, "")
            $content = $content.Replace($scriptScript, "")
            $content = $content.Replace($loaderScript, "")
            # Clean up empty lines that might be left after removing scripts
            $content = $content -replace '(?m)^\s*$', ''
            
            if ($content -match '</body>') {
                $content = $content -replace '</body>', "    $correctScripts`n</body>"
            } else {
                $content += "`n    $correctScripts"
            }
        }
    } else {
        if ($content -match '</body>') {
            $content = $content -replace '</body>', "    $correctScripts`n</body>"
        } else {
            $content += "`n    $correctScripts"
        }
    }


    if ($content -ne $originalContent) {
        Set-Content -Path $file.FullName -Value $content
        Write-Output "Updated $($file.Name)"
    } else {
        Write-Output "No changes needed for $($file.Name)"
    }
}
