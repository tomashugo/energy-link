// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

// global modules
const axios 	 = require('axios').default;
const config     = require('config');

// local modules
const Comando                   = require('./Comando');
const Constants	                = require('../../helpers/constants');
const Cliente                   = require('../../models/Cliente');

// configs
const dbCobranca        = config.get('system.dbCobranca');
const backend_url       = config.get('backend.url');
const rotaInstalacao    = config.get('backend.rotaInstalacao');

class ComandoAptoCorte extends Comando {
    constructor (searchPort) {
        super('@aptocorte');
        this.searchPort     = searchPort;
        this.funcaoExecutar = this.comandoAptoCorte;        
    }

    comandoAptoCorte (client, number, data) {
        const inst = data.body.split(" ")[1];       
        
        var url = `${backend_url}:${dbCobranca}/${rotaInstalacao}`;
        
        console.log('Linha 26');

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