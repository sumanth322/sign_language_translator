@echo off
echo ================================================
echo   Sign Language Translator - Node.js Backend
echo ================================================
echo.

echo [1/3] Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found! Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo OK - Node.js found

echo.
echo [2/3] Checking npm installation...
npm --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm not found! Please install npm
    pause
    exit /b 1
)
echo OK - npm found

echo.
echo [3/3] Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not found! Please install Python from https://python.org/
    pause
    exit /b 1
)
echo OK - Python found

echo.
echo ================================================
echo   Starting Server...
echo ================================================
echo.

echo Server will start at http://localhost:3000
echo Press Ctrl+C to stop the server
echo.

npm start

pause
