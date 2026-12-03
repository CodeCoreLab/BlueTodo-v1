$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$appDir = Join-Path $root 'app'
$backupDir = Join-Path $root 'backup'
$origBackup = Join-Path $backupDir 'BlueTodo-1.3.5-orig.exe'
$outExe = Join-Path $appDir 'BlueTodo.exe'

$csc = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path $csc)) {
    throw "csc.exe not found at $csc"
}

$wvCore = Join-Path $appDir 'Microsoft.Web.WebView2.Core.dll'
$wvForms = Join-Path $appDir 'Microsoft.Web.WebView2.WinForms.dll'
if (-not (Test-Path $wvCore) -or -not (Test-Path $wvForms)) {
    throw "WebView2 DLLs missing in $appDir"
}

# Back up original BlueTodo.exe once before overwriting
if (-not (Test-Path $origBackup) -and (Test-Path $outExe)) {
    New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
    Copy-Item -Path $outExe -Destination $origBackup -Force
    Write-Host "Backed up original BlueTodo.exe -> $origBackup"
}

$sources = @(
    (Join-Path $PSScriptRoot 'NativeMethods.cs'),
    (Join-Path $PSScriptRoot 'StorageHelper.cs'),
    (Join-Path $PSScriptRoot 'WidgetForm.cs'),
    (Join-Path $PSScriptRoot 'Program.cs')
)
$manifest = Join-Path $PSScriptRoot 'app.manifest'

$args = @(
    '/nologo',
    '/target:winexe',
    '/platform:x64',
    '/optimize+',
    '/utf8output',
    "/win32manifest:$manifest",
    "/out:$outExe",
    '/r:System.dll',
    '/r:System.Core.dll',
    '/r:System.Drawing.dll',
    '/r:System.Windows.Forms.dll',
    "/r:$wvCore",
    "/r:$wvForms"
) + $sources

Write-Host "Compiling BlueTodo.exe with csc.exe (x64, .NET Framework 4.x)..."
& $csc @args
if ($LASTEXITCODE -ne 0) {
    throw "csc.exe failed with exit code $LASTEXITCODE"
}

$info = Get-Item $outExe
Write-Host ("Build succeeded: {0} ({1:N1} KB)" -f $info.FullName, ($info.Length / 1KB))
