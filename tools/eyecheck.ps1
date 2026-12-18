param([string]$Mode = 'all')
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $env:TEMP 'eye'
New-Item -ItemType Directory -Force -Path $out | Out-Null
$shots = @('1-cover.jpg', '2-forecast.jpg', '3-alarm.jpg', '4-title.png')
if ($Mode -eq 'all' -or $Mode -eq 'scale') {
  foreach ($s in $shots) {
    $src = [System.Drawing.Image]::FromFile((Join-Path $root "screenshots\$s"))
    foreach ($w in @(768, 384, 192)) {
      $h = [int]([math]::Round($src.Height * $w / $src.Width))
      $bmp = New-Object System.Drawing.Bitmap $w, $h
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $g.DrawImage($src, 0, 0, $w, $h)
      $g.Dispose()
      $name = [System.IO.Path]::GetFileNameWithoutExtension($s) + "-$w.png"
      $bmp.Save((Join-Path $out $name), [System.Drawing.Imaging.ImageFormat]::Png)
      $bmp.Dispose()
    }
    $src.Dispose()
  }
}
if ($Mode -eq 'all' -or $Mode -eq 'crop') {
  $crops = @(
    @('1-cover.jpg', 'c1-nearmiss.png', 300, 190, 440, 160),
    @('1-cover.jpg', 'c1-rail.png', 880, 38, 144, 560),
    @('1-cover.jpg', 'c1-strip.png', 0, 552, 1024, 88),
    @('2-forecast.jpg', 'c2-forecast.png', 310, 150, 400, 180),
    @('2-forecast.jpg', 'c2-rail.png', 880, 38, 144, 560),
    @('3-alarm.jpg', 'c3-caught.png', 230, 90, 460, 160),
    @('3-alarm.jpg', 'c3-strip.png', 0, 552, 1024, 88),
    @('4-title.png', 'c4-title.png', 0, 0, 1024, 300),
    @('4-title.png', 'c4-bottom.png', 0, 440, 1024, 200)
  )
  foreach ($c in $crops) {
    $src = [System.Drawing.Image]::FromFile((Join-Path $root "screenshots\$($c[0])"))
    $rect = New-Object System.Drawing.Rectangle $c[2], $c[3], $c[4], $c[5]
    $bmp = New-Object System.Drawing.Bitmap $c[4], $c[5]
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.DrawImage($src, (New-Object System.Drawing.Rectangle 0, 0, $c[4], $c[5]), $rect, [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()
    $bmp.Save((Join-Path $out $c[1]), [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    $src.Dispose()
  }
}
Write-Output "eye outputs in $out"
Get-ChildItem $out | Select-Object Name, Length | Format-Table -AutoSize
