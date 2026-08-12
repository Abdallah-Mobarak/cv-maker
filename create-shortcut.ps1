# Creates a desktop shortcut "CV Maker" with a generated CV icon.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

# --- 1. Generate an .ico file (blue rounded square with "CV") ---------------
Add-Type -AssemblyName System.Drawing
$iconPath = Join-Path $root 'cv-maker.ico'
$bmp = New-Object System.Drawing.Bitmap 64, 64
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'
$g.TextRenderingHint = 'AntiAliasGridFit'
$g.Clear([System.Drawing.Color]::Transparent)
$brush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 37, 99, 235))
$path = New-Object System.Drawing.Drawing2D.GraphicsPath
$r = 14
$path.AddArc(0, 0, $r, $r, 180, 90); $path.AddArc(63 - $r, 0, $r, $r, 270, 90)
$path.AddArc(63 - $r, 63 - $r, $r, $r, 0, 90); $path.AddArc(0, 63 - $r, $r, $r, 90, 90)
$path.CloseFigure()
$g.FillPath($brush, $path)
$font = New-Object System.Drawing.Font('Segoe UI', 24, [System.Drawing.FontStyle]::Bold)
$fmt = New-Object System.Drawing.StringFormat
$fmt.Alignment = 'Center'; $fmt.LineAlignment = 'Center'
$g.DrawString('CV', $font, [System.Drawing.Brushes]::White, (New-Object System.Drawing.RectangleF(0, 1, 64, 64)), $fmt)
$g.Dispose()
$hIcon = $bmp.GetHicon()
$icon = [System.Drawing.Icon]::FromHandle($hIcon)
$fs = [System.IO.File]::Create($iconPath)
$icon.Save($fs)
$fs.Close()
$bmp.Dispose()

# --- 2. Create the desktop shortcut ----------------------------------------
$desktop = [Environment]::GetFolderPath('Desktop')
$shortcutPath = Join-Path $desktop 'CV Maker.lnk'
$shell = New-Object -ComObject WScript.Shell
$sc = $shell.CreateShortcut($shortcutPath)
$sc.TargetPath = Join-Path $root 'CV-Maker.bat'
$sc.WorkingDirectory = $root
$sc.IconLocation = "$iconPath,0"
$sc.Description = 'CV Maker - build and export your CV'
$sc.Save()

Write-Host "Done! Shortcut created at: $shortcutPath"
