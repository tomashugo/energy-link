// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

class Comando {
    constructor (seletor, executar, passos, clienteService) {
        this.seletor = seletor;
        this.funcaoExecutar = executar;
        this.passos = passos;
        this.clienteService = clienteService;
    }

    setLogObject (logObject) { 
        this.logObject = logObject;
    }

    executar() {
        const command = this.seletor.substring(1);
        const argument = arguments[2].body.split(" ")[1];
        
        this.logObject.save(command, argument);
        this.funcaoExecutar(...arguments, this.clienteService);
    }

    checar (data) {
        var comandoRecebido = data.body.split(" ")[0];
        return comandoRecebido.toUpperCase().startsWith(this.seletor.toUpperCase());
    }
}

module.exports = Comando;