$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$appDir = Join-Path $root 'app'
$backupDir = Join-Path $root 'backup'
$origBackup = Join-Path $backupDir 'BlueTodo-orig.exe'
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

# Back up original BlueTodo.exe once before overwriting.
# A bare exe in backup/ cannot start on its own: it needs the WebView2 managed DLLs
# (else FileNotFoundException: Microsoft.Web.WebView2.WinForms) and the web/ assets
# that WidgetForm loads from exeDir\web. A half-built backup is worse than none --
# it looks like a rollback point but dies on launch -- so copy the full runtime set.
# Both steps are idempotent so a backup taken before this fix heals in place.
if (-not (Test-Path $origBackup) -and (Test-Path $outExe)) {
    New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
    Copy-Item -Path $outExe -Destination $origBackup -Force
    Write-Host "Backed up original BlueTodo.exe -> $origBackup"
}

if (Test-Path $origBackup) {
    $bDll = Join-Path $backupDir 'WebView2Loader.dll'
    if (-not (Test-Path $bDll)) {
        Copy-Item -Path (Join-Path $appDir 'Microsoft.Web.WebView2.*.dll') -Destination $backupDir -Force
        Copy-Item -Path (Join-Path $appDir 'WebView2Loader.dll') -Destination $backupDir -Force
        Write-Host "Copied WebView2 runtime DLLs into $backupDir"
    }
    $bWeb = Join-Path $backupDir 'web'
    if (-not (Test-Path (Join-Path $bWeb 'index.html'))) {
        Copy-Item -Path (Join-Path $appDir 'web') -Destination $bWeb -Recurse -Force
        Write-Host "Copied web assets into $bWeb (backup is now runnable as-is)"
    }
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
