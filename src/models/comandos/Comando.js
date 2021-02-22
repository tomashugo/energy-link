// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

class Comando {
    constructor (seletor) {
        this.seletor = seletor;
    }

    setLogObject (logObject) { 
        this.logObject = logObject;
    }

    executar() {
        const command = this.seletor.substring(1);
        const argument = arguments[2].body.split(" ")[1];

        this.logObject.save(command, argument);        
        this.funcaoExecutar(...arguments);
    }

    checar (data) {
        var comandoRecebido = data.body.split(" ")[0];
        return comandoRecebido.toUpperCase().startsWith(this.seletor.toUpperCase());
    }
}

module.exports = Comando;