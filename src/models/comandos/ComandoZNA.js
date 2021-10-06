// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const Comando = require('./Comando');
const { retornoDaApi } = require('../../helpers');

class ComandoZNA extends Comando {
  constructor() {
    super('@zna');
    this.funcaoExecutar = this.comandoZNA;
  }

  comandoZNA(client, number, data, clienteService) {
    const zna = data.body.split(' ')[1];

    clienteService
      .getZNA(zna)
      .then(retornoDaApi)
      .then((retorno) => retorno(client, number));
  }
}

module.exports = ComandoZNA;
