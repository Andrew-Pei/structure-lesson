# 组装 index.html：模板 + three.js + base64 图片
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot   # 项目目录（source 的上一级）
$ref  = $PSScriptRoot                       # 源码目录
$t  = [IO.File]::ReadAllText((Join-Path $ref 'template.html')) -replace '</script>\s*$',''   # 去掉结尾的 </script>，与第二段拼成同一个脚本
$t2 = [IO.File]::ReadAllText((Join-Path $ref 'template2.html'))
$three = [IO.File]::ReadAllText((Join-Path $ref 'three.min.js'))
function B($p) { [Convert]::ToBase64String([IO.File]::ReadAllBytes($p)) }
$all = $t.Replace('/*__THREE__*/', $three).
  Replace('__COVER__', (B (Join-Path $ref 'assets\cover-s.jpg'))).
  Replace('__ZHAO__', (B (Join-Path $ref 'assets\zhaozhou-s.jpg'))).
  Replace('__AKASHI__', (B (Join-Path $ref 'assets\akashi-s.jpg'))) + $t2
[IO.File]::WriteAllText((Join-Path $root 'index.html'), $all, [Text.UTF8Encoding]::new($false))
$js = [regex]::Matches($all, '(?s)<script>(.*?)</script>')
[IO.File]::WriteAllText((Join-Path $ref 'main.js'), $js[1].Groups[1].Value, [Text.UTF8Encoding]::new($false))
"index.html: $((Get-Item (Join-Path $root 'index.html')).Length) bytes"
node --check (Join-Path $ref 'main.js'); "syntax exit $LASTEXITCODE"
