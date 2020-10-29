// import { create, Client } from '@open-wa/wa-automate';
const wa = require('@open-wa/wa-automate');
const EnergyLink = require('./src/EnergyLink');
var mongoose = require('mongoose');
 
wa.create().then(client => start(client));
 
function start(client) {
  var arguments = process.argv;
  mongoose.connect('mongodb://localhost:27017/test', {useNewUrlParser: true, useUnifiedTopology: true});
  var Schema = mongoose.Schema;

  var autoRefreshDatabase = new Schema({
    Arquivo: String,
    Pid: Number,
    Instance: String,
    Port: Number
  });

  obj = {
    Arquivo: require.main.filename,
    Pid: process.pid,
    Instance: arguments[2],
    Port: arguments[3]
  };

  const AutoRefreshDatabaseModel = mongoose.model('AutoRefreshDatabase', autoRefreshDatabase);

  const model = new AutoRefreshDatabaseModel(obj);
  model.save().then(() => console.log('criado em',new Date()));

  console.log(require.main.filename,process.pid);

  EnergyLink.setInstance(arguments[2]);
  EnergyLink.setSearchPort(arguments[3]);

  client.onMessage(async message => {
    EnergyLink.handler(client,message,wa);
  });
}