// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados
const wa = require('@open-wa/wa-automate');
const config = require('config');
const EnergyLink = require('./src/EnergyLink');
const { AutoRefreshDatabaseModel } = require('./db');
const  { ev } = require('@open-wa/wa-automate');
const fs = require('fs');

ev.on('qr.**', async qrcode => {
  const imageBuffer = Buffer.from(
    qrcode.replace('data:image/png;base64,', ''),
    'base64'
  );
  fs.writeFileSync('qr_code.png', imageBuffer);
});

wa.create().then(client => {  
    start(client);  
});
 
function start(client) {
  var arguments = process.argv;
  
  const obj = {
    Arquivo: require.main.filename,
    Pid: process.pid,
    Instance: config.get('system.instance'),
    Port: config.get('system.port')
  };
   
  const model = new AutoRefreshDatabaseModel(obj); 

  model.save().then(() => console.log(`[server.js ${obj.Instance}] AutoRefreshDatabaseModel created at`, new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })));

  console.log(`[server.js ${obj.Instance}]`,require.main.filename, process.pid);

  const energyLink = new EnergyLink(obj.Instance, obj.Port, client);

  client.onMessage(async message => {
    energyLink.handler(client, message, wa);
  });
}