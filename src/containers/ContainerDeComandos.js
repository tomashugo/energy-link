// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

class ContainerDeComandos {
    constructor () {
        this.comandos = [];
    }

    adicionarComando (comando) {
        if (Array.isArray(comando)) {
            comando.forEach(c => {
                this.comandos.push(c);
            })
        }
        else 
            this.comandos.push(comando);
    }

    loopDeComandos (data) {
        var comandosValidos = this.comandos.filter(comando => {
            return comando.checar(data)
        });
        return comandosValidos;
    }
}

module.exports = ContainerDeComandos;