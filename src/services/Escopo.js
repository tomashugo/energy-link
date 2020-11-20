const axios = require('axios').default;

class Escopo {

    constructor (instance, dbPort) {
        this.instance = instance;
        this.url = 'http://localhost:' + dbPort + '/';

        this.scopeInst = {};        
        this.scopeContact = {};        
        this.mapLeaderElectrician = {};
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
        ScopeDatabaseModel.find({Instance: this.instance}).exec().then(responses => {
            if (responses.length) {
                responses.forEach(r => {
                    this.scopeInst = unBufferIt(r.scopeInst);
                    this.scopeContact = unBufferIt(r.scopeContact);
                });
            }
        });
    }
    
    setActualScope () {
        ScopeDatabaseModel.find({Instance: this.instance}).exec().then(responses => {
            if (responses.length) {			
                responses.forEach(r => {
                    r.scopeInst = bufferIt(this.scopeInst);
                    r.scopeContact = bufferIt(this.scopeContact);
                    r.save();
                });
            }
            else {
                const obj = {Instance: this.instance, scopeInst: bufferIt(this.scopeInst), scopeContact: bufferIt(this.scopeContact)};
                const model = new ScopeDatabaseModel(obj);
                model.save().then(() => console.log('criado em',new Date()));
            }
        });
    }
}

module.exports = Escopo;