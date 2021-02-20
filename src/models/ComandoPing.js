const Comando = require('./Comando');
const Constants = require('../helpers/constants');

class ComandoPing extends Comando {
    constructor () {
        super('@ping', null, 1, null);
        this.funcaoExecutar = this.comandoPing;
    }

    comandoPing (client, number) {			
        client.sendText(number, Constants.SISTEMA_OPERANDO);						
    }
}

module.exports = ComandoPing;