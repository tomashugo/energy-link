// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const Comando = require('./Comando');
const { retornoDaApi } = require('../../helpers');

class ComandoInst extends Comando {
    constructor () {
        super('@inst');
        this.funcaoExecutar = this.comandoInst;
    }

    comandoInst (client, number, data, clienteService) {
        const inst = data.body.split(" ")[1];
        
        clienteService.getClienteInst(inst)
            .then(retornoDaApi)
            .then(retorno => retorno(client,number));	
    }
}

module.exports = ComandoInst;
