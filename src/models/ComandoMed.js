const Comando = require('./Comando');
const { retornoDaApi } = require('../helpers');

class ComandoMed extends Comando {
    constructor (clienteService) {
        super('@med', null, 1, null);
        this.funcaoExecutar = this.comandoMed;
        this.clienteService = clienteService;
    }

    comandoMed (client, number, data) {
        var med = data.body.split(" ")[1];

		this.clienteService.getClienteMed(med)
			.then(retornoDaApi)
			.then(retorno => retorno(client,number));
    }
}

module.exports = ComandoMed;
