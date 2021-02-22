// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const Comando = require('./Comando');
const { retornoDaApi } = require('../../helpers');

class ComandoMed extends Comando {
    constructor () {
        super('@med');
        this.funcaoExecutar = this.comandoMed;
    }

    comandoMed (client, number, data, clienteService) {
        var med = data.body.split(" ")[1];

		clienteService.getClienteMed(med)
			.then(retornoDaApi)
			.then(retorno => retorno(client,number));
    }
}

module.exports = ComandoMed;
