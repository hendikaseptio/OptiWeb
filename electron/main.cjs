const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let serverProcess;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
        },
        autoHideMenuBar: true,
        title: "OptiWeb SaaS Toolkit"
    });

    const PORT = 4173; // Port for SvelteKit Node server
    
    // Path to the compiled SvelteKit server
    const serverPath = path.join(__dirname, '../build/index.js');
    
    // Start SvelteKit Server using Electron's built-in Node
    // ELECTRON_RUN_AS_NODE=1 tells the Electron binary to act exactly like standard Node.js
    serverProcess = spawn(process.execPath, [serverPath], {
        env: { ...process.env, PORT, ORIGIN: `http://localhost:${PORT}`, ELECTRON_RUN_AS_NODE: '1' },
        stdio: 'inherit'
    });

    // Give the server 2 seconds to bind to the port
    setTimeout(() => {
        mainWindow.loadURL(`http://localhost:${PORT}`);
    }, 2000);

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.on('ready', createWindow);

app.on('window-all-closed', () => {
    if (serverProcess) serverProcess.kill();
    if (process.platform !== 'darwin') app.quit();
});

app.on('will-quit', () => {
    if (serverProcess) serverProcess.kill();
});
