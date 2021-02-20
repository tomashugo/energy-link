const Comando = require('./Comando');
const Constants = require('../helpers/constants');

class ComandoAjuda extends Comando {
    constructor () {
        super('@ajuda', null, 1, null);
        this.funcaoExecutar = this.comandoAjuda;
    }

    comandoAjuda (client, number) {
        const msg = Constants.AJUDA;
		client.sendText(number, msg);
    }
}

module.exports = ComandoAjuda;