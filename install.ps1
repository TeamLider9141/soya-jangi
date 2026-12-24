# Soya jangi: Windowsda bitta buyruq bilan yuklab, yoqish. Windows 10 va 11 dagi PowerShell 5.1 yetarli.
#   powershell -c "irm https://raw.githubusercontent.com/TeamLider9141/soya-jangi/main/install.ps1 | iex"
# Hamma narsa foydalanuvchi papkasidagi soya-jangi ichiga tushadi: administrator huquqi so'ralmaydi.
# Bu faylda faqat ASCII belgilar bo'lsin: PowerShell egri tirnoqni ham satr oxiri deb o'qiydi.
& {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue' # ko'rsatkich PowerShell 5.1 da yuklashni juda sekinlashtiradi
  $repo = 'TeamLider9141/soya-jangi'
  $ref = if ($env:SOYA_REF) { $env:SOYA_REF } else { 'main' } # boshqa tarmoq yoki commitni sinash uchun
  $dir = Join-Path $HOME 'soya-jangi'
  $tmp = Join-Path $HOME "soya-jangi-yuklash-$PID" # o'yin bilan bitta diskda, shunda papkani ko'chirish mumkin
  $node = 'https://nodejs.org/dist/latest-v24.x'

  try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    if ((Test-Path "$dir\*") -and -not (Test-Path "$dir\soya-server\server.js")) {
      throw "$dir papkasida boshqa fayllar bor. Uni boshqa joyga ko'chirib, buyruqni qayta bering."
    }
    New-Item $tmp -ItemType Directory -Force | Out-Null

    Write-Host "O'yin yuklanmoqda..."
    Invoke-WebRequest "https://github.com/$repo/archive/$ref.zip" -OutFile "$tmp\soya.zip" -UseBasicParsing
    [IO.Compression.ZipFile]::ExtractToDirectory("$tmp\soya.zip", "$tmp\soya")
    New-Item $dir -ItemType Directory -Force | Out-Null
    Copy-Item "$tmp\soya\*\*" $dir -Recurse -Force

    $major = 0
    if ((Get-Command node -ErrorAction SilentlyContinue) -and (Get-Command npm -ErrorAction SilentlyContinue)) {
      $major = [int](node -p 'parseInt(process.versions.node)')
    }
    if ($major -lt 18 -and -not (Test-Path "$dir\node\node.exe")) {
      Write-Host "Node.js yuklanmoqda (bir marta, taxminan 35 MB)..."
      $arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'x64' }
      $line = (Invoke-RestMethod "$node/SHASUMS256.txt") -split "`n" | Where-Object { $_ -like "*-win-$arch.zip" } | Select-Object -First 1
      $sum, $file = -split $line
      Invoke-WebRequest "$node/$file" -OutFile "$tmp\node.zip" -UseBasicParsing
      # Get-FileHash emas: PowerShell 7 ichidan ochilgan 5.1 uni topa olmaydi
      $hash = [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash([IO.File]::ReadAllBytes("$tmp\node.zip"))) -replace '-'
      if ($hash -ne $sum) { throw 'Node.js fayli buzuq yuklandi. Buyruqni qayta bering.' }
      [IO.Compression.ZipFile]::ExtractToDirectory("$tmp\node.zip", "$tmp\node")
      Move-Item "$tmp\node\*" "$dir\node"
    }
  } catch {
    Write-Host "Xato: $($_.Exception.Message)" -ForegroundColor Red
    Read-Host 'Yopish uchun Enter bosing' | Out-Null
    return
  } finally {
    Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
  }

  Write-Host "Tayyor: $dir"
  Write-Host "Keyingi safar yoqish: $dir\soya-server\ishga-tushirish.bat"
  Write-Host ''
  & "$dir\soya-server\ishga-tushirish.bat"
}
