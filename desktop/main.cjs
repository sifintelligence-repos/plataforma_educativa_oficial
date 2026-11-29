const { app, BrowserWindow } = require("electron");
const { spawn } = require("node:child_process");
const http = require("node:http");
const path = require("node:path");

const root = path.join(__dirname, "..");
const url = "http://127.0.0.1:8080/";
let server = null;

function portOpen() {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(true);
    });
    req.on("error", () => resolve(false));
    req.setTimeout(800, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function ensureServer() {
  if (await portOpen()) return;
  server = spawn("npm", ["run", "dev"], {
    cwd: root,
    stdio: "inherit",
    shell: true,
  });
  for (let i = 0; i < 80; i += 1) {
    if (await portOpen()) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("El campus no abrió en el puerto 8080");
}

function openWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 840,
    backgroundColor: "#101012",
    autoHideMenuBar: true,
    title: "Campus SIF",
  });
  win.loadURL(url);
}

app.whenReady().then(async () => {
  await ensureServer();
  openWindow();
});

app.on("window-all-closed", () => {
  if (server) server.kill();
  app.quit();
});
