class Comando {
    constructor (seletor, executar, passos) {
        this.seletor = seletor;
        this.funcaoExecutar = executar;
        this.passos = passos;
    }

    executar() {
        this.funcaoExecutar(...arguments);
    }

    checar (data) {
        var comandoRecebido = data.body.split(" ")[0];
        return comandoRecebido.toUpperCase().startsWith(this.seletor.toUpperCase());
    }
}

module.exports = Comando;