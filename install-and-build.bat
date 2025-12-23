@echo off
echo 🚀 Silent Support - Installation and Build Script
echo.

echo Step 1: Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo ❌ Node.js is not installed on your system.
    echo.
    echo Please follow these steps:
    echo 1. Go to https://nodejs.org/
    echo 2. Download the LTS version ^(recommended^)
    echo 3. Run the installer ^(accept all defaults^)
    echo 4. Restart this command prompt
    echo 5. Run this script again
    echo.
    echo Press any key to open Node.js download page...
    pause >nul
    start https://nodejs.org/
    exit /b 1
)

echo ✅ Node.js is installed
node --version
npm --version
echo.

echo Step 2: Installing project dependencies...
echo This may take a few minutes...
npm install
if %errorlevel% neq 0 (
    echo.
    echo ❌ Failed to install dependencies
    echo Try running: npm install --force
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully
echo.

echo Step 3: Building production version...
npm run build
if %errorlevel% neq 0 (
    echo.
    echo ❌ Build failed
    echo Check the error messages above
    pause
    exit /b 1
)

echo.
echo 🎉 SUCCESS! Your Silent Support platform is built and ready!
echo.
echo ✅ Build folder created: ./build/
echo ✅ Ready for deployment
echo.
echo Next steps:
echo 1. Go to https://netlify.com
echo 2. Sign up for free account
echo 3. Drag the 'build' folder to deploy
echo 4. Your site will be live instantly!
echo.
echo Or follow DEPLOYMENT_GUIDE.md for other options
echo.
pause