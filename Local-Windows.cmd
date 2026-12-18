@echo off
cd /d "%~dp0"
node -e "const v=process.versions.node.split('.').map(Number);require('node:sqlite');if(v[0]<22||(v[0]===22&&v[1]<13)||typeof Response.json!=='function')process.exit(1)" 2>nul
if errorlevel 1 (
 echo Node.js 24 LTS or newer is required: node:sqlite is not available in the installed Node.
 pause
 exit /b 1
)
echo Open http://127.0.0.1:8787/admin and use the key saved in admin.secret.
node local.mjs
pause
