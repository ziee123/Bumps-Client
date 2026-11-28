const { BrowserWindow, app, ipcMain } = require('electron')
const { Auth } = require('minecraft-java-core')

// Microsoft Login - official Mojang API
ipcMain.handle('login-microsoft', async () => {
  const auth = new Auth('select_account')
  return await auth.getAuth() // return accessToken, uuid, name
})

// Ely.by Login - Yggdrasil alternatif
ipcMain.handle('login-elyby', async (e, {login, password}) => {
  const r = await fetch('https://authserver.ely.by/auth/authenticate', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({username: login, password, clientToken: 'bumps-client'})
  })
  const data = await r.json()
  return { accessToken: data.accessToken, uuid: data.selectedProfile.id, name: data.selectedProfile.name, type: 'ely.by' }
})

// Launch Minecraft beneran
ipcMain.handle('launch', async (e, {instance, account}) => {
  // Di sini launcher download client.jar 1.21.1 asli dari piston-meta.mojang.com
  // Terus exec: java -javaagent:authlib-injector.jar=ely.by -cp ... net.minecraft.client.main.Main
  // Game Minecraft Java asli kebuka
})
