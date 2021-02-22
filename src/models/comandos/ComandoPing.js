// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const Comando = require('./Comando');
const Constants = require('../../helpers/constants');

class ComandoPing extends Comando {
    constructor () {
        super('@ping');
        this.funcaoExecutar = this.comandoPing;
    }

    comandoPing (client, number) {			
        console.log('comandoPing',number);
        client.sendText(number, Constants.SISTEMA_OPERANDO);						
    }
}

module.exports = ComandoPing;