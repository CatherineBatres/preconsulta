@echo off
chcp 65001 >nul
rem Sube los cambios de los issues #1, #2 y #3 de PreConsulta.
rem Antes: descomprime preconsulta-issues-1-2-3.zip DENTRO de la carpeta del repositorio (aceptar reemplazar)
rem y copia este archivo a esa misma carpeta. Luego dale doble clic.

cd /d "%~dp0"
if not exist ".git" (
  echo Este archivo tiene que estar dentro de la carpeta del repositorio preconsulta.
  pause
  exit /b 1
)
if not exist "app\servicio\page.js" (
  echo No encuentro los archivos nuevos. Descomprime primero el zip dentro de esta carpeta.
  pause
  exit /b 1
)

echo Quitando la carpeta duplicada preconsulta-etapa3-auditoria...
if exist "preconsulta-etapa3-auditoria" rmdir /S /Q "preconsulta-etapa3-auditoria"

git add -A
rem Este archivo no se sube al repositorio.
git reset -q -- "%~nx0"
echo.
echo Cambios que se van a subir:
git status --short
echo.
git commit -m "Etapa 3: enlace y QR del servicio, quien llena la ficha, accesibilidad y consentimiento (closes #1, closes #2, refs #3)"
git push
echo.
echo Listo. Revisa en Vercel (Deployments) que el ultimo despliegue diga Ready.
pause
