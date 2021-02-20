const Comando                   = require('./Comando');
const axios 	                = require('axios').default;
const Constants	                = require('../helpers/constants');
const Cliente                   = require('../models/Cliente');

class ComandoAptoCorte extends Comando {
    constructor (dbCobranca, searchPort) {
        super('@aptocorte', 1, null);
        this.funcaoExecutar = this.comandoAptoCorte;
        this.dbCobranca = dbCobranca;
        this.searchPort = searchPort;
    }

    comandoAptoCorte (client, number, data) {
        const inst = data.body.split(" ")[1];       
        
        var url = `http://localhost:${this.dbCobranca}/inst`;
        
        axios.post(url, { q: inst, port: this.searchPort }).then(response => {                    
            var obj = response.data;

            if (Object.keys(obj).length != 0) {               
                const replyMsg = Constants.APTO_CORTE;
                client.sendText(number, replyMsg);
                
                const clienteSap = new Cliente(obj);
                client.sendText(number, clienteSap.toString());               
            }
            else {
                const replyMsg = Constants.NAO_APTO_CORTE;
                client.sendText(number, replyMsg);
            }
        }).catch(err => {
            console.log(err);
        });
    }
}

module.exports = ComandoAptoCorte;