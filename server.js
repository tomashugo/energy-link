// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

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
  model.save().then(() => console.log(`[server.js ${obj.Instance}] AutoRefreshDatabaseModel created at`, new Date()));

  console.log(`[server.js ${obj.Instance}]`,require.main.filename, process.pid);

  const energyLink = new EnergyLink(obj.Instance, obj.Port, client);

  client.onMessage(async message => {
    energyLink.handler(client, message, wa);
  });
}