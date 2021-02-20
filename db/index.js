const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/test', {useNewUrlParser: true, useUnifiedTopology: true});
var Schema = mongoose.Schema;

var scopeDatabaseModel = new Schema({
    Instance: String,
    scopeInst: Buffer,
	scopeContact: Buffer,
	scopeLoc: Buffer,
	scopeLiveLocation: Buffer
});

const ScopeDatabaseModel = mongoose.model('ScopeDatabaseModel', scopeDatabaseModel);

var autoRefreshDatabase = new Schema({
    Arquivo: String,
    Pid: Number,
    Instance: String,
    Port: Number
  });

const AutoRefreshDatabaseModel = mongoose.model('AutoRefreshDatabase', autoRefreshDatabase);

module.exports = {
    ScopeDatabaseModel,
    AutoRefreshDatabaseModel
};