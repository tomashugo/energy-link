// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const Comando           = require('./Comando');
const Constants         = require('../../helpers/constants');
const MediaService      = require('../../services/MediaService');
const { getArg, log } 	= require('../../helpers');

class ComandoMedia extends Comando {
    constructor () {
        super('@ns');

        this.funcaoExecutar = this.comandoMedia;
        this.mediaService = null;
    }

    comandoMedia (client, number, data, _, escopo, {leader, region}) {
        if (!this.mediaService) {
            this.mediaService = new MediaService(escopo);
        }
        else {
            this.mediaService.escopo = escopo;
        }

        if (data.mimetype) {
            if (region != 'Indica' && region != 'Elcca') {
                this.mediaService.image(client, data, {leader, region});
            }
        }
        else {
            var ns = getArg(data.body);
            escopo.scopeInst[number] = ns;

            escopo.setActualScope();

            var replyMsg = `${Constants.SALVAR_ARQUIVOS_NS} ${ns}`;
            client.sendText(number, replyMsg);

            log(region, leader, number, 'ns', ns);
        }
    }

    checar (data) {
        var comandoRecebido = data.body.split(' ')[0];
        return comandoRecebido.toUpperCase().startsWith(this.seletor.toUpperCase()) || data.mimetype;
    }
}

module.exports = ComandoMedia;