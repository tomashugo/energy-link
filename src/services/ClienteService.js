// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

// global modules
const axios     = require('axios').default;
const config    = require('config');

// local modules
const Cliente   = require('../models/Cliente');
const Constants = require('../helpers/constants');

// configs
const backend_url       = config.get('backend.url');
const rotaInstalacao    = config.get('backend.rotaInstalacao');
const rotaMedidor       = config.get('backend.rotaMedidor');
const rotaVizinho       = config.get('backend.rotaVizinho')


class ClienteService {
    constructor (porta) {
        this.url = `${backend_url}:${porta}`;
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

    getCliente(param, rota) {
        var url = `${this.url}/${rota}`;

        return this.getApi(url, param);
    }

    getClienteInst (inst) {
        return this.getCliente(inst, rotaInstalacao);
    }

    getClienteMed (med) {
        return this.getCliente(med, rotaMedidor);
    }

    getMedidoresVizinhos (med) {
        var url = `${this.url}/${rotaVizinho}`;

        return axios.post(url, { q: med }).then(response => {
            var obj = response.data;

			var replyMsg = Constants.BUSCANDO_VIZINHOS;

			if (Object.keys(obj).length != 0) {
                replyMsg += `\n${Constants.MEDIDORES_ANTERIORES}: ${obj.anteriores.join(', ')}`;
                replyMsg += `\n${Constants.MEDIDORES_POSTERIORES}: ${obj.posteriores.join(', ')}`;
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