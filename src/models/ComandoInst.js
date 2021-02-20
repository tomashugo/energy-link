const Comando = require('./Comando');
const { retornoDaApi } = require('../helpers');

class ComandoInst extends Comando {
    constructor () {
        super('@inst', 1, null);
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
