// módulos globais
const axios = require('axios');
const config = require('config');

// módulos globais
const Comando = require('./Comando');
const Cliente = require('../Cliente');

// constantes
const Constants  = require('../../helpers/constants');

const { INST_ENCONTRADAS } 	= require('../../helpers/constantFunctions');

// configs
const backend_url 		= config.get('backend.url');
const rotaLocalizacao 	= config.get('backend.rotaLocalizacao');

class ComandoLocalizacao extends Comando {
    constructor (searchPort) {
        super ('@localizacao');
        this.funcaoExecutar = this.comandoLocalizacao;
        this.searchPort = searchPort;
        this.continue = false;
    }

    comandoLocalizacao (client, number, data, _, escopo, {region, leader}) {
        const body = data.body;

        console.log('comandoLocalizacao');

        if (data.lat && data.lng && !data.shareDuration) {
            console.log(this.instance, data.lat, data.lng);

            escopo.scopeLoc[number] = {lat: data.lat, lng: data.lng};

            var replyMsg = Constants.TIPO_BUSCA_LOC;            
            client.sendText(number, replyMsg);					
            
            escopo.setActualScope();
            this.continue = true;
            console.log(this.continue);
        }
        else if (escopo.scopeLoc[number]) {
            const loc = +body;

            var { lat, lng } = escopo.scopeLoc[number];
            console.log('lat',lat,'lng',lng);
            
            if (loc === 1) {
                var url = `${backend_url}:${this.searchPort}/${rotaLocalizacao}`;
                client.simulateTyping(number, true);
                client.sendText(number, Constants.BUSCANDO_1000KWH_1000M); 

                this.getNear(client, number, url, lat, lng, this.searchPort);
                log(region, leader, prettyNumber, 'location', '');
            }

            if (loc === 2) {
                var url = `${backend_url}:${this.dbCobranca}/${rotaLocalizacao}`;
                client.simulateTyping(number, true);
                client.sendText(number, Constants.BUSCANDO_APTO_100M);

                this.getNear(client, number, url, lat, lng);
                log(region, leader, prettyNumber, 'location-cobranca', '');
            }				

            escopo.scopeLoc[number] = false;
            escopo.setActualScope();

            this.continue = false;
        }
    } 

    async getNear(client, number, url, lat, lng) {
		axios.post(url, { lat, lng, dist: 0.05, port: this.searchPort }).then(response => {
			console.log(response.data, lat, lng);
			var objs = response.data;

			var keys = Object.keys(objs);
			if (keys.length > 0)
				client.sendText(number, INST_ENCONTRADAS(keys.length));
			else
				client.sendText(number, Constants.INST_NAO_ATENDE_CRITERIO);

			keys.forEach(key => {
				var obj = objs[key];
                const clienteSap = new Cliente(obj);
		        client.sendText(number, clienteSap.toString());
			});

			client.simulateTyping(number, true);
		}).catch(
			err => {
				client.sendText(number, Constants.TEMPO_DE_RESPOSTA_EXCEDIDO);
			}
		);
	}

    checar (data) {
        return data.lat && data.lng && !data.shareDuration || this.continue;
    }
}

module.exports = ComandoLocalizacao;