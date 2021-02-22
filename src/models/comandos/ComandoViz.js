// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const Comando = require('./Comando');

class ComandoViz extends Comando {
    constructor () {
        super('@viz');
        this.funcaoExecutar = this.comandoViz;
    }

    comandoViz (client, number, data, clienteService) {
        var viz = data.body.split(" ")[1];

		clienteService.getMedidoresVizinhos(viz)
			.then(retorno => {
				client.sendText(number, retorno);
		});
    }
}

module.exports = ComandoViz;
