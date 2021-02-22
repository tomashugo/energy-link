// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const Comando = require('./Comando');
const Constants = require('../../helpers/constants');

class ComandoAjuda extends Comando {
    constructor () {
        super('@ajuda');
        this.funcaoExecutar = this.comandoAjuda;
    }

    comandoAjuda (client, number) {
        const msg = Constants.AJUDA;
		client.sendText(number, msg);
    }
}

module.exports = ComandoAjuda;