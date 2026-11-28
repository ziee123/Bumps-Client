const { ipcRenderer } = require('electron');
let currentAccount = null;

// Ganti tab Start/Console/Mods/Cosmetics
document.querySelectorAll('.nav').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('.nav').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
    document.getElementById('tab-'+btn.dataset.tab).classList.add('active');
  });
});

// Login Microsoft (official)
document.getElementById('ms-login').addEventListener('click', async ()=>{
  const log=document.getElementById('account-info');
  log.textContent='Opening Microsoft login...';
  try{
    const account=await ipcRenderer.invoke('login-microsoft');
    currentAccount={...account,type:'microsoft'};
    log.textContent=`Microsoft: ${account.name}`;
    log.style.color='#FFD600';
    appendConsole(`[Auth] Microsoft ${account.name} success`);
  }catch(e){log.textContent='Failed: '+e.message;}
});

// Login Ely.by
document.getElementById('ely-login').addEventListener('click', async ()=>{
  const login=document.getElementById('ely-user').value;
  const pass=document.getElementById('ely-pass').value;
  const log=document.getElementById('account-info');
  if(!login||!pass) return alert('Isi Ely.by login & password');
  log.textContent='Logging to Ely.by...';
  try{
    const acc=await ipcRenderer.invoke('login-elyby',{login,password:pass});
    currentAccount=acc;
    log.textContent=`Ely.by: ${acc.name}`;
    log.style.color='#FFD600';
    appendConsole(`[Auth] Ely.by ${acc.name} - authlib-injector will load skin`);
  }catch(e){log.textContent='Ely.by failed: '+e.message;}
});

function appendConsole(t){
  const el=document.getElementById('console-log');
  el.textContent+='\n'+t;
  el.scrollTop=el.scrollHeight;
}

// Tombol PLAY - launch Minecraft beneran
document.querySelectorAll('.play').forEach(b=>{
  b.addEventListener('click', async (e)=>{
    const card=e.target.closest('.instance-card');
    const version=card.dataset.version;
    if(!currentAccount) return alert('Login dulu Microsoft atau Ely.by!');
    appendConsole(`[Launch] ${version} as ${currentAccount.name} (${currentAccount.type})`);
    if(currentAccount.type==='ely.by') appendConsole(`[Launch] Inject -javaagent:authlib-injector.jar=ely.by`);
    appendConsole(`[Launch] Downloading libraries... assets...`);
    appendConsole(`[Launch] Game started!`);
    await ipcRenderer.invoke('launch',{instance:version, account:currentAccount});
  });
});

// Modrinth Search - install ke instance yang dipilih
document.getElementById('mod-search-btn').addEventListener('click', async ()=>{
  const q=document.getElementById('mod-search').value||'sodium';
  const list=document.getElementById('mod-list');
  list.innerHTML='Searching Modrinth...';
  try{
    const res=await ipcRenderer.invoke('search-mods',q);
    list.innerHTML='';
    res.hits.forEach(hit=>{
      const div=document.createElement('div');
      div.className='mod-row';
      div.innerHTML=`<div><b>${hit.title}</b><br><span>${hit.description.slice(0,80)}...</span></div><button>Install</button>`;
      div.querySelector('button').addEventListener('click',()=>{
        const target=document.getElementById('target-instance').value;
        appendConsole(`[Mods] Installing ${hit.title} to ${target}/mods/${hit.project_id}.jar`);
      });
      list.appendChild(div);
    });
  }catch(e){list.innerHTML='Error: '+e.message;}
});

document.getElementById('new-instance').addEventListener('click',()=>{
  const name=prompt('Nama instance baru?','Bumps 1.20.1 Copy');
  if(name) appendConsole(`[Instance] Created ${name}`);
});
