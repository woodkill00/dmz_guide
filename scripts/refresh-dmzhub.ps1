<#
.SYNOPSIS
Capture DMZHub X01 in normal headed Edge and review the staged data.
.DESCRIPTION
Default: metadata/markers only. -ReviewOnly is offline. -Assets explicitly
uses the existing local-only tile/icon collector; it does not apply source data.
Source changes use the X01 map's existing Review source update controls.
#>
param([switch]$ReviewOnly,[switch]$Assets)
$ErrorActionPreference='Stop'
if ($ReviewOnly -and $Assets) { throw '-ReviewOnly cannot collect assets. Remove -Assets for offline review.' }
$repo=(Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$nodeCommand=Get-Command node -CommandType Application -ErrorAction Stop | Select-Object -First 1
$capture=Join-Path $repo 'tools/hajin-map/scripts/capture-dmzhub-x01.mjs'
$review=Join-Path $repo 'tools/hajin-map/scripts/review-dmzhub-capture.mjs'
if (-not (Test-Path -LiteralPath $capture -PathType Leaf) -or -not (Test-Path -LiteralPath $review -PathType Leaf)) { throw 'Run this launcher from a complete DMZ Guide checkout.' }
Push-Location $repo
try {
 if (-not $ReviewOnly) {
  if (-not (Test-Path -LiteralPath (Join-Path $repo 'tools/hajin-map/node_modules/playwright/package.json') -PathType Leaf)) { throw 'Install map dependencies first: npm run map:install' }
  $preflightArgs=@('--experimental-strip-types',$review,'--preflight')
  if ($Assets) { $preflightArgs+='--assets' }
  & $nodeCommand.Source @preflightArgs
  if ($LASTEXITCODE -ne 0) { throw 'DMZHub capture paths failed validation; collection was not started.' }
  Write-Host 'Opening normal Edge for the public DMZHub map. No account tokens or personal browser profile are used.'
  $captureArgs=@($capture)
  if ($Assets) { $captureArgs+='--assets' }
  & $nodeCommand.Source @captureArgs
  if ($LASTEXITCODE -ne 0) { throw 'DMZHub capture failed. A403/challenge is an access restriction; the existing map data is retained. Retry normal Edge later. No review receipt was replaced.' }
 }
 & $nodeCommand.Source --experimental-strip-types $review
 if ($LASTEXITCODE -ne 0) { throw 'DMZHub draft review failed; no source update was applied. Check the error above.' }
} finally { Pop-Location }
