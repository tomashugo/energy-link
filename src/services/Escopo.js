// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const { bufferIt, unBufferIt } = require('../helpers');
const { ScopeDatabaseModel } = require('../../db');

class Escopo {
    constructor (instance, dbPort) {
        this.instance = instance;
        this.url = 'http://localhost:' + dbPort + '/';

        this.scopeInst = {};        
        this.scopeContact = {};        
        this.scopeLoc = {};
        this.scopeLiveLocation = {};
        this.scopeLiveLocationRequest = {};        
        this.scopeLiveLocation = {};        
        this.scopeLastLiveLocation = {};        
        this.scopeLiveLocationPromise = {};

        this.ScopeDatabaseModel = ScopeDatabaseModel;
    }

    getActualScope () {
        this.scopeInst = {};
        this.scopeContact = {};
        this.scopeLoc = {};
        this.scopeLiveLocation = {};

        this.ScopeDatabaseModel.find({Instance: this.instance}).exec().then(responses => {
            if (responses.length) {
                responses.forEach(r => {
                    this.scopeInst = unBufferIt(r.scopeInst);
                    this.scopeContact = unBufferIt(r.scopeContact);
                    this.scopeLoc = unBufferIt(r.scopeLoc);
                    this.scopeLiveLocation = unBufferIt(r.scopeLiveLocation);
                });
            }
        });
    }

    setActualScope () {
        try {
            this.ScopeDatabaseModel.find({Instance: this.instance}).exec().then(responses => {
                if (responses.length) {			
                    responses.forEach(r => {
                        r.scopeInst = bufferIt(this.scopeInst);
                        r.scopeContact = bufferIt(this.scopeContact);
                        r.scopeLoc = bufferIt(this.scopeLoc);
                        r.scopeLiveLocation = bufferIt(this.scopeLiveLocation);
                        r.save();
                    });
                }
                else {
                    const obj = {
                        Instance: this.instance, 
                        scopeInst: bufferIt(this.scopeInst), 
                        scopeContact: bufferIt(this.scopeContact),
                        scopeLoc: bufferIt(this.scopeLoc),
                        scopeLiveLocation: bufferIt(this.scopeLiveLocation),
                    };
                    const model = new ScopeDatabaseModel(obj);
                    model.save().then(() => console.log('[Energy Link] Scope Object Created At', new Date()));
                }
            });
        }
        catch (erro) {
            console.log(error);
        }
    }

    //deprecated
    checkScopeLastLiveLocation (client) {
        return function () {
            const lastLives = Object.keys(this.scopeLastLiveLocation);
            const now = new Date();
            lastLives.forEach(number => {
                const timeDiference = now - this.scopeLastLiveLocation[number];
                if (timeDiference > minToMs(30)) {
                    console.log(`Warning!!! ${number} doesn't respond to liveLocation() for the last ${timeDiference/(60*1000)} minutes`);
        
                    if (!this.scopeLiveLocationRequest[number]) {
                        if (now.getHours() < 20 && now.getHours() > 4) {
                            client.sendText(number, 'Por favor, envie novamente a sua localização em tempo real');
                            this.scopeLiveLocationRequest[number] = true;
                        }
                    }			
                }
            });
        }
    }

}

module.exports = Escopo;