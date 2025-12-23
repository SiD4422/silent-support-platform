@echo off
echo 🚀 Silent Support - Launch Script
echo.

echo Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js not found. Please install Node.js from https://nodejs.org/
    echo    Download the LTS version and run this script again.
    pause
    exit /b 1
)

echo ✅ Node.js found
echo.

echo Installing dependencies...
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed
echo.

echo Building production version...
npm run build
if %errorlevel% neq 0 (
    echo ❌ Build failed
    pause
    exit /b 1
)

echo ✅ Build successful
echo.

echo 🎉 Your Silent Support platform is ready!
echo.
echo Next steps:
echo 1. Push to GitHub: git init, git add ., git commit, git push
echo 2. Deploy to Netlify: https://netlify.com (drag the 'build' folder)
echo 3. Or follow DEPLOYMENT_GUIDE.md for detailed instructions
echo.
echo To test locally: npm start
echo.
pause