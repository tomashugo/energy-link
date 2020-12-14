// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const axios = require('axios').default;
const mongoose = require('mongoose');
const { bufferIt, unBufferIt } = require('../helpers');

class Escopo {
    constructor (instance, dbPort) {
        this.instance = instance;
        this.url = 'http://localhost:' + dbPort + '/';

        this.scopeInst = {};        
        this.scopeContact = {};        
        this.mapLeaderElectrician = {};

        mongoose.connect('mongodb://localhost:27017/test', {useNewUrlParser: true, useUnifiedTopology: true});
        var Schema = mongoose.Schema;

        var scopeDatabaseModel = new Schema({
            Instance: String,
            scopeInst: Buffer,
            scopeContact: Buffer
        });

        this.ScopeDatabaseModel = mongoose.model('ScopeDatabaseModel', scopeDatabaseModel);
    }

    getMapLeaderElectrician() {    
        axios.get(this.url, {
            'maxBodyLength': Infinity,
            'maxContentLength': Infinity,
        }).then(response => {
            var obj = response.data;
    
            obj.forEach((element) => {
                const region = element.region;
                const leader = element.leader;
                const number = element.number;
    
                if (!this.mapLeaderElectrician[region]) {
                    this.mapLeaderElectrician[region] = {};
                }
    
                if (!this.mapLeaderElectrician[region][leader])
                    this.mapLeaderElectrician[region][leader] = [];
    
                this.mapLeaderElectrician[region][leader].push(number);
            })
        });
    }
    
    getActualScope () {
        this.ScopeDatabaseModel.find({Instance: this.instance}).exec().then(responses => {
            if (responses.length) {
                responses.forEach(r => {
                    this.scopeInst = unBufferIt(r.scopeInst);
                    this.scopeContact = unBufferIt(r.scopeContact);
                });
            }
        });
    }
    
    setActualScope () {
        this.ScopeDatabaseModel.find({Instance: this.instance}).exec().then(responses => {
            if (responses.length) {			
                responses.forEach(r => {
                    r.scopeInst = bufferIt(this.scopeInst);
                    r.scopeContact = bufferIt(this.scopeContact);
                    r.save();
                });
            }
            else {
                const obj = {Instance: this.instance, scopeInst: bufferIt(this.scopeInst), scopeContact: bufferIt(this.scopeContact)};
                const model = new this.ScopeDatabaseModel(obj);
                model.save().then(() => console.log('criado em',new Date()));
            }
        });
    }
}

module.exports = Escopo;