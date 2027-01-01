const { contextBridge } = require('electron');

// Seul point de contact entre l'interface et le système. À étendre à l'Étape 4
// (Enregistrer sous, ouvrir un projet) avec ipcRenderer.invoke, une fonction à la fois.
contextBridge.exposeInMainWorld('desktop', {
  isDesktop: true,
  platform: process.platform,
});
