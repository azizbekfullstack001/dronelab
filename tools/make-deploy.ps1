# Netlify uchun toza "deploy" papkasini yig'adi (ishlatilmaydigan katta fayllarsiz).
# Ishga tushirish (loyiha papkasidan):  powershell -ExecutionPolicy Bypass -File tools\make-deploy.ps1
$root = Split-Path -Parent $PSScriptRoot
$out  = Join-Path $root 'deploy'
$keepCfg = Join-Path $root 'tools\deploy-files\_headers'

if (Test-Path $out) { Remove-Item $out -Recurse -Force }
New-Item -ItemType Directory -Path $out | Out-Null

# faqat saytga kerak bo'lganlar: *.html, css, js, img, models, vendor
$dirs = 'css','js','img','models','vendor','fonts'
foreach ($d in $dirs) {
  robocopy (Join-Path $root $d) (Join-Path $out $d) /E /NFL /NDL /NJH /NJS /NP `
    /XF 'happy-student-with-backpack.zip' 'person.glb' 'human3D.glb' 'person.js' 'motion.js' (Join-Path $root 'models\student\model.glb') | Out-Null
}
Copy-Item (Join-Path $root '*.html') $out
Copy-Item $keepCfg (Join-Path $out '_headers')

$mb = [math]::Round(((Get-ChildItem $out -Recurse -File | Measure-Object Length -Sum).Sum) / 1MB, 1)
Write-Host "Tayyor: $out ($mb MB). Netlify'ga shu papkani sudrab tashlang."
