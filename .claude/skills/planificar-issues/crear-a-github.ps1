# Crea a GitHub una tanda d'esborranys de /planificar-issues (ADR-0007).
#
# Llegeix drafts/issues/tanda.json (milestones, etiquetes i ordre dels
# issues) i un fitxer drafts/issues/<slug>.md per issue. Les referències
# "#<slug>" entre esborranys se substitueixen pel número real de GitHub.
# El resultat (slug -> número) es desa a drafts/issues/creats.json.
#
# Es pot tornar a executar sense duplicar res: salta els milestones i els
# issues que ja existeixen i actualitza les etiquetes.
#
# L'executa l'usuari, mai l'agent. Des de l'arrel del repositori:
#   powershell -ExecutionPolicy Bypass -File .\.claude\skills\planificar-issues\crear-a-github.ps1

$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding $false
$OutputEncoding = $utf8
[Console]::OutputEncoding = $utf8

$arrel = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$carpeta = Join-Path $arrel 'drafts\issues'
$fitxerTanda = Join-Path $carpeta 'tanda.json'
$fitxerCreats = Join-Path $carpeta 'creats.json'

function Assert-Gh([string]$que) {
    if ($LASTEXITCODE -ne 0) { throw "Ha fallat: $que" }
}

function Read-Utf8([string]$ruta) {
    return [System.IO.File]::ReadAllText($ruta, $utf8)
}

function Save-Creats {
    $ordenat = [ordered]@{}
    foreach ($k in $creats.Keys) { $ordenat[$k] = $creats[$k] }
    [System.IO.File]::WriteAllText($fitxerCreats, ($ordenat | ConvertTo-Json), $utf8)
}

# Substitueix "#<slug>" pel número dels issues ja creats. Les referències a
# slugs que encara no tenen número es deixen tal qual.
function Resolve-Referencies([string]$text) {
    return [regex]::Replace($text, '#([a-z0-9][a-z0-9-]*[a-z0-9])', {
        param($m)
        $slug = $m.Groups[1].Value
        if ($creats.ContainsKey($slug)) { return "#$($creats[$slug])" }
        return $m.Value
    })
}

if (-not (Test-Path $fitxerTanda)) { throw "No hi ha $fitxerTanda" }
$tanda = Read-Utf8 $fitxerTanda | ConvertFrom-Json
$repo = (gh repo view --json nameWithOwner --jq '.nameWithOwner')
Assert-Gh 'identificar el repositori'
Write-Host "Repositori: $repo"

$creats = @{}
if (Test-Path $fitxerCreats) {
    $anterior = Read-Utf8 $fitxerCreats | ConvertFrom-Json
    foreach ($p in $anterior.PSObject.Properties) { $creats[$p.Name] = [int]$p.Value }
}

# --- 1. Milestones --------------------------------------------------------------
$existents = @(gh api "repos/$repo/milestones?state=all&per_page=100" --jq '.[].title')
Assert-Gh 'llistar milestones'
foreach ($m in $tanda.milestones) {
    if ($existents -contains $m.titol) { Write-Host "Milestone ja existeix: $($m.titol)"; continue }
    $parametres = @("repos/$repo/milestones", '-f', "title=$($m.titol)",
        '-f', "description=$($m.descripcio)")
    if ($m.data_limit) { $parametres += @('-f', "due_on=$($m.data_limit)T23:59:59Z") }
    gh api @parametres --silent
    Assert-Gh "crear el milestone $($m.titol)"
    Write-Host "Milestone creat: $($m.titol)"
}

# --- 2. Etiquetes (--force: si ja existeix, l'actualitza) -----------------------
foreach ($e in $tanda.etiquetes) {
    gh label create $e.nom --repo $repo --color $e.color --description $e.descripcio --force
    Assert-Gh "crear l'etiqueta $($e.nom)"
}

# --- 3. Llegeix els esborranys ----------------------------------------------------
$esborranys = @()
foreach ($slug in $tanda.issues) {
    $ruta = Join-Path $carpeta "$slug.md"
    if (-not (Test-Path $ruta)) { throw "Falta l'esborrany $slug.md" }
    $text = Read-Utf8 $ruta
    $titol = ($text -split "`n")[0].TrimStart('#', ' ').Trim()
    $capcalera = [regex]::Match($text, '(?m)^Etiquetes:(.*?)·\s*Milestone:\s*(.+)$')
    if (-not $capcalera.Success) { throw "$slug.md no té la línia 'Etiquetes: ... · Milestone: ...'" }
    $etiquetes = @([regex]::Matches($capcalera.Groups[1].Value, '`([^`]+)`') |
        ForEach-Object { $_.Groups[1].Value })
    $milestone = $capcalera.Groups[2].Value.Trim()
    if ($milestone -like 'cap*') { $milestone = $null }
    $inici = $text.IndexOf('## Context')
    if ($inici -lt 0) { throw "$slug.md no té la secció '## Context'" }
    $esborranys += [pscustomobject]@{
        slug = $slug; titol = $titol; etiquetes = $etiquetes
        milestone = $milestone; cos = $text.Substring($inici)
    }
}

# --- 4. Crea els issues en ordre ----------------------------------------------------
$tmp = Join-Path $env:TEMP 'motoclub-issue.md'
foreach ($e in $esborranys) {
    if ($creats.ContainsKey($e.slug)) {
        Write-Host "Ja creat: #$($creats[$e.slug]) $($e.slug)"; continue
    }
    [System.IO.File]::WriteAllText($tmp, (Resolve-Referencies $e.cos), $utf8)
    $parametres = @('issue', 'create', '--repo', $repo, '--title', $e.titol, '--body-file', $tmp)
    if ($e.milestone) { $parametres += @('--milestone', $e.milestone) }
    foreach ($l in $e.etiquetes) { $parametres += @('--label', $l) }
    $url = gh @parametres
    Assert-Gh "crear l'issue $($e.slug)"
    $creats[$e.slug] = [int](($url | Select-Object -Last 1).Trim() -split '/')[-1]
    Save-Creats
    Write-Host "Issue #$($creats[$e.slug]) creat: $($e.titol)"
}

# --- 5. Completa les referències a issues creats després --------------------------
foreach ($e in $esborranys) {
    $abans = $e.cos
    $despres = Resolve-Referencies $abans
    $pendents = [regex]::Matches($abans, '#([a-z0-9][a-z0-9-]*[a-z0-9])') |
        Where-Object { $tanda.issues -contains $_.Groups[1].Value }
    if (@($pendents).Count -eq 0) { continue }
    [System.IO.File]::WriteAllText($tmp, $despres, $utf8)
    gh issue edit $creats[$e.slug] --repo $repo --body-file $tmp | Out-Null
    Assert-Gh "actualitzar les referències de #$($creats[$e.slug])"
}
Remove-Item $tmp -ErrorAction SilentlyContinue

Write-Host ''
Write-Host 'Fet. Números assignats (drafts/issues/creats.json):'
foreach ($slug in $tanda.issues) { Write-Host "  #$($creats[$slug])  $slug" }
