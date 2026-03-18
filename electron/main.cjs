const { app, BrowserWindow, Menu, shell, dialog } = require("electron");
const path = require("path");
const { spawn } = require("child_process");
const http = require("http");
const fs = require("fs");

let mainWindow = null;
let nextProcess = null;
let serverStarted = false;
const PORT = 48721;

function getUserDataRoot() {
  return app.getPath("userData");
}

function waitForServer(port, maxMs = 120000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    function tryOnce() {
      const req = http.get(`http://127.0.0.1:${port}/`, (res) => {
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() - start > maxMs) {
          reject(new Error("Timeout esperando al servidor Next"));
          return;
        }
        setTimeout(tryOnce, 400);
      });
    }
    tryOnce();
  });
}

function killNextProcess() {
  if (!nextProcess) return;
  const pid = nextProcess.pid;
  nextProcess = null;
  if (process.platform === "win32" && pid) {
    try {
      spawn("taskkill", ["/pid", String(pid), "/f", "/t"], {
        windowsHide: true,
        stdio: "ignore",
      });
    } catch (_) {
      /* ignore */
    }
  } else if (pid) {
    try {
      process.kill(pid, "SIGTERM");
    } catch (_) {
      /* ignore */
    }
  }
}

function startNextProd() {
  const userData = getUserDataRoot();
  const nodeBin = path.join(process.resourcesPath, "nodejs", "node.exe");
  const standaloneDir = path.join(process.resourcesPath, "standalone");

  if (!fs.existsSync(nodeBin)) {
    dialog.showErrorBox(
      "Netto Sheet",
      "Falta node.exe empaquetado. Reinstalá la app o generá el instalador en Windows."
    );
    app.quit();
    return;
  }
  if (!fs.existsSync(path.join(standaloneDir, "server.js"))) {
    dialog.showErrorBox("Netto Sheet", "Falta el servidor empaquetado (standalone).");
    app.quit();
    return;
  }

  const logPath = path.join(userData, "server.log");
  const logStream = fs.openSync(logPath, "a");
  nextProcess = spawn(nodeBin, ["server.js"], {
    cwd: standaloneDir,
    windowsHide: true,
    env: {
      ...process.env,
      NODE_ENV: "production",
      PORT: String(PORT),
      HOSTNAME: "127.0.0.1",
      NETTO_DATA_DIR: userData,
    },
    stdio: ["ignore", logStream, logStream],
  });

  nextProcess.on("error", (err) => {
    dialog.showErrorBox("Netto Sheet", "No se pudo iniciar el servidor: " + err.message);
    app.quit();
  });
}

function startNextDev() {
  const userData = getUserDataRoot();
  const projectRoot = path.join(__dirname, "..");
  const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
  nextProcess = spawn(
    npmCmd,
    ["run", "dev", "--", "-p", String(PORT), "-H", "127.0.0.1"],
    {
      cwd: projectRoot,
      shell: true,
      env: {
        ...process.env,
        NETTO_DATA_DIR: userData,
      },
      stdio: "inherit",
    }
  );
}

async function ensureNextServer() {
  if (serverStarted) {
    try {
      await waitForServer(PORT, 8000);
    } catch (_) {
      /* ventana nueva tras crash parcial */
    }
    return;
  }
  serverStarted = true;

  const userData = getUserDataRoot();
  if (!fs.existsSync(path.join(userData, "data"))) {
    fs.mkdirSync(path.join(userData, "data"), { recursive: true });
  }

  if (app.isPackaged) {
    startNextProd();
  } else {
    startNextDev();
  }

  try {
    await waitForServer(PORT);
  } catch (e) {
    dialog.showErrorBox("Netto Sheet", e.message || String(e));
    killNextProcess();
    serverStarted = false;
    throw e;
  }
}

async function createWindow() {
  try {
    await ensureNextServer();
  } catch {
    app.quit();
    return;
  }

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
    show: false,
  });

  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.loadURL(`http://127.0.0.1:${PORT}/`);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function setupMenu() {
  const template = [
    {
      label: "Archivo",
      submenu: [
        {
          label: "Abrir carpeta de datos",
          click() {
            shell.openPath(path.join(getUserDataRoot(), "data"));
          },
        },
        { type: "separator" },
        { role: "quit", label: "Salir" },
      ],
    },
    {
      label: "Ayuda",
      submenu: [
        {
          label: "Buscar actualizaciones…",
          async click() {
            if (!app.isPackaged) {
              dialog.showMessageBox(mainWindow, {
                message: "Las actualizaciones automáticas solo funcionan en la app instalada (.exe).",
              });
              return;
            }
            try {
              const { autoUpdater } = require("electron-updater");
              await autoUpdater.checkForUpdates();
              dialog.showMessageBox(mainWindow, {
                message:
                  "Si hay una versión nueva, se descargará y te avisará al terminar. También podés bajar el instalador desde GitHub.",
              });
            } catch (e) {
              dialog.showMessageBox(mainWindow, {
                message: "No se pudo comprobar actualizaciones: " + (e.message || String(e)),
              });
            }
          },
        },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.whenReady().then(async () => {
  setupMenu();

  if (app.isPackaged) {
    try {
      const { autoUpdater } = require("electron-updater");
      autoUpdater.autoDownload = true;
      autoUpdater.on("update-downloaded", () => {
        dialog
          .showMessageBox(mainWindow, {
            type: "info",
            message: "Hay una actualización lista.",
            detail: "Reiniciá la app para instalar la nueva versión.",
            buttons: ["Reiniciar ahora", "Después"],
          })
          .then(({ response }) => {
            if (response === 0) {
              autoUpdater.quitAndInstall(false, true);
            }
          });
      });
      autoUpdater.checkForUpdatesAndNotify().catch(() => {});
    } catch (_) {
      /* electron-updater opcional si falla config */
    }
  }

  await createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      void createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  killNextProcess();
  app.quit();
});

app.on("before-quit", () => {
  killNextProcess();
});
