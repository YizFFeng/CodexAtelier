$ErrorActionPreference='Stop'
$project=Join-Path $PSScriptRoot 'src\CodexAtelier.csproj'
$out=Join-Path $PSScriptRoot 'dist\Atelier-Windows-x64'
$build=Join-Path $PSScriptRoot 'artifacts'
dotnet publish $project -c Release --artifacts-path $build -o $out --nologo
if ($LASTEXITCODE -ne 0) {throw 'Build failed'}
dotnet (Join-Path $out 'CodexAtelier.dll') --self-test
if ($LASTEXITCODE -ne 0) {throw 'Self-test failed'}
$files=foreach ($name in 'CodexAtelier.exe','CodexAtelier.dll','CodexAtelier.runtimeconfig.json','CodexAtelier.deps.json') {
    Join-Path $out $name
}
$files+=@(Join-Path $PSScriptRoot 'README.md'; Join-Path $PSScriptRoot 'NOTICE.md'; Join-Path $PSScriptRoot 'LICENSE')
$archive=Join-Path $PSScriptRoot 'dist\CodexAtelier-Windows-x64.zip'
Compress-Archive -LiteralPath $files -DestinationPath $archive -Force
Get-FileHash -LiteralPath $archive -Algorithm SHA256
