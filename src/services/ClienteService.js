// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const Cliente = require('../models/Cliente');
const Constants = require('../helpers/constants');
const axios = require('axios').default;

class ClienteService {
    constructor (porta) {
        this.url = 'http://localhost:'+porta;
    }

    getApi(url, q, port = 7788) {
        return axios.post(url, { q, port }).then(response => {            
            var obj = response.data;

			if (Object.keys(obj).length != 0) {               
                return new Cliente(obj);
			}
			else {
                return {};
			}
        }).catch(e => {});
    }

    getClienteInst (inst) {
        var url = this.url + '/inst';

        return this.getApi(url, inst);
    }

    getClienteMed (med) {
        var url = this.url + '/med';

        return this.getApi(url, med);
    }

    getMedidoresVizinhos (med) {
        var url = this.url + '/viz';

        return axios.post(url, { q: med }).then(response => {
            var obj = response.data;

			var replyMsg = Constants.BUSCANDO_VIZINHOS;

			if (Object.keys(obj).length != 0) {
				replyMsg += "\nMedidores Anteriores: " + obj.anteriores.join(", ");
                replyMsg += "\nMedidores Posteriores: " + obj.posteriores.join(", ");
                return replyMsg;
			}
			else {
                var replyMsg = Constants.ROTEIRO_NAO_ENCONTRADO;
                return replyMsg;
			}
		}).catch(e => Constants.ERRO_ACONTECEU);
    }
}

module.exports = ClienteService;