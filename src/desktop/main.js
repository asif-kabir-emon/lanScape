import { app, BrowserWindow, shell } from "electron";
import { join } from "node:path";
import { startServer } from "../server.js";

let mainWindow;
let scannerServer;

async function createWindow() {
  process.env.SCANNER_DATA_DIR = join(app.getPath("userData"), "scanner-data");
  const serverInfo = await startServer({ port: 0 });
  scannerServer = serverInfo.server;

  mainWindow = new BrowserWindow({
    width: 1320,
    height: 820,
    minWidth: 1080,
    minHeight: 720,
    title: "LANScope",
    backgroundColor: "#0d1422",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.removeMenu();
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  await mainWindow.loadURL(serverInfo.url);
}

const hasLock = app.requestSingleInstanceLock();

if (!hasLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(createWindow);
}

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on("before-quit", () => {
  scannerServer?.close();
});
