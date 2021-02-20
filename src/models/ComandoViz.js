const Comando = require('./Comando');

class ComandoViz extends Comando {
    constructor (clienteService) {
        super('@viz', null, 1, null);
        this.funcaoExecutar = this.comandoViz;
        this.clienteService = clienteService;
    }

    comandoViz (client, number, data) {
        var viz = data.body.split(" ")[1];

		this.clienteService.getMedidoresVizinhos(viz)
			.then(retorno => {
				client.sendText(number, retorno);
		});
    }
}

module.exports = ComandoViz;
