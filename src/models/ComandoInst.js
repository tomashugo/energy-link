const Comando = require('./Comando');
const { retornoDaApi } = require('../helpers');

class ComandoInst extends Comando {
    constructor (clienteService) {
        super('@inst', null, 1, null);
        this.funcaoExecutar = this.comandoInst;
        this.clienteService = clienteService;
    }

    comandoInst (client, number, data) {
        const inst = data.body.split(" ")[1];
        
        this.clienteService.getClienteInst(inst)
            .then(retornoDaApi)
            .then(retorno => retorno(client,number));	
    }
}

module.exports = ComandoInst;
