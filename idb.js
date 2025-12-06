// Простая обёртка для IndexedDB (применяется в демонстрации)
(function(global){
  const DB_NAME='ecolesson_db';
  const DB_VER=1;
  let db;
  function open(){
    return new Promise((res,rej)=>{
      const r=indexedDB.open(DB_NAME,DB_VER);
      r.onupgradeneeded=function(e){
        const d=e.target.result;
        if(!d.objectStoreNames.contains('users')) d.createObjectStore('users',{keyPath:'id',autoIncrement:true});
        if(!d.objectStoreNames.contains('scores')) d.createObjectStore('scores',{keyPath:'key'});
        if(!d.objectStoreNames.contains('missions')) d.createObjectStore('missions',{keyPath:'id',autoIncrement:true});
        if(!d.objectStoreNames.contains('photos')) d.createObjectStore('photos',{keyPath:'id',autoIncrement:true});
        if(!d.objectStoreNames.contains('badges')) d.createObjectStore('badges',{keyPath:'id',autoIncrement:true});
      };
      r.onsuccess=function(e){db=e.target.result;res(db)};
      r.onerror=function(e){rej(e)};
    })
  }
  function tx(store,mode='readonly'){return db.transaction(store,mode).objectStore(store)}
  async function ensure(){if(db) return db; await open(); return db}

  async function migrateLocalStorage(){await ensure(); try{const ls=localStorage.getItem('user'); if(ls){const user=JSON.parse(ls); const store=tx('users','readwrite'); store.add(Object.assign({created:Date.now()},user)); localStorage.removeItem('user'); console.log('Migrated user to IndexedDB');}}catch(e){console.warn('Migration failed',e)} }

  async function putScore(key,value){await ensure(); return new Promise((res,rej)=>{const s=tx('scores','readwrite');const req=s.put({key,value});req.onsuccess=()=>res(true);req.onerror=rej})}
  async function getScore(key){await ensure();return new Promise((res,rej)=>{const s=tx('scores');const r=s.get(key);r.onsuccess=()=>res(r.result? r.result.value : null);r.onerror=rej})}
  async function addMission(obj){await ensure();return new Promise((res,rej)=>{const s=tx('missions','readwrite');const r=s.add(Object.assign({created:Date.now()},obj));r.onsuccess=()=>res(r.result);r.onerror=rej})}
  async function listMissions(){await ensure();return new Promise((res,rej)=>{const s=tx('missions');const r=s.getAll();r.onsuccess=()=>res(r.result);r.onerror=rej})}
  async function savePhoto(blob){await ensure();return new Promise((res,rej)=>{const s=tx('photos','readwrite');const r=s.add({blob,created:Date.now()});r.onsuccess=()=>res(r.result);r.onerror=rej})}
  async function listPhotos(){await ensure();return new Promise((res,rej)=>{const s=tx('photos');const r=s.getAll();r.onsuccess=()=>res(r.result);r.onerror=rej})}
  async function addBadge(badge){await ensure();return new Promise((res,rej)=>{const s=tx('badges','readwrite');const r=s.add(Object.assign({created:Date.now()},badge));r.onsuccess=()=>res(r.result);r.onerror=rej})}
  async function listBadges(){await ensure();return new Promise((res,rej)=>{const s=tx('badges');const r=s.getAll();r.onsuccess=()=>res(r.result);r.onerror=rej})}

  global.ECO_IDB={open,migrateLocalStorage,putScore,getScore,addMission,listMissions,savePhoto,listPhotos,addBadge,listBadges};
})(window);