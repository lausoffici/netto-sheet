const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("nettoDesktop", {
  isDesktop: true,
});
