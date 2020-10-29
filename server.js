// import { create, Client } from '@open-wa/wa-automate';
const wa = require('@open-wa/wa-automate');
const EnergyLink = require('./src/EnergyLink');
 

wa.create().then(client => start(client));
 
function start(client) {
  var arguments = process.argv;

  EnergyLink.setInstance(arguments[2]);
  EnergyLink.setSearchPort(arguments[3]);

  client.onMessage(async message => {
    EnergyLink.handler(client,message,wa);
    //if (message.body === 'Hi') {
      //await client.sendText(message.from, '👋 Hello!');
    //}
  });
}