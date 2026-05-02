$ErrorActionPreference = 'SilentlyContinue'
$payload = [Console]::In.ReadToEnd()
if (-not $payload) { exit 0 }

try {
  $j = $payload | ConvertFrom-Json
} catch {
  exit 0
}

$file = $j.tool_input.file_path
if (-not $file) { exit 0 }
if (-not (Test-Path -LiteralPath $file)) { exit 0 }
if ($file -notmatch '\.(tsx?|jsx?|mjs|cjs|json|jsonc|css|scss|md|mdx|yml|yaml|html)$') { exit 0 }

& npx --no-install prettier --write --log-level=silent $file 2>$null
exit 0
