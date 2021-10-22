// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const config    = require('config');
const axios     = require('axios');

const Comando = require('./Comando');

const { getArg, log, stringifyArray } 	                        = require('../../helpers');
const Constants                                                 = require('../../helpers/constants');
const { NOME_LIDER_NOVA_REGIONAL, VINCULAR_LIDER_REGIONAL } 	= require('../../helpers/constantFunctions');

const backend_url = config.get('backend.url');
const dbCadastroNumero = config.get('system.dbCadastroNumero');
const numerosPermitidosCadastro = config.get('system.numerosPermitidosCadastro');


class ComandoNum extends Comando {
    constructor () {
        super('@num');

        this.executar = this.comandoNum;
        this.continue = false;
    }

    comandoNum (client, number, data, _, escopo, {region, leader}, mapLeaderElectrician) {
        const body = data.body;

        if (!this.continue) this.continue = true;

        if (escopo.scopeContact[number]) {            
            if (escopo.scopeContact[number].next === 'region') {
                const regions = Object.keys(mapLeaderElectrician);
                const regionNumber = +body;

                var consistent = false;

                if (Number.isInteger(regionNumber) && (regionNumber >= 1 && regionNumber <= regions.length)) {
                    var contactRegion = regions[regionNumber - 1];
                    consistent = true;
                }
                else if (typeof body === 'string') {
                    var contactRegion = body.replace(" ", "");;
                    consistent = true;
                }

                if (consistent) {
                    escopo.scopeContact[number] = { ...escopo.scopeContact[number], region: contactRegion };
                    escopo.scopeContact[number].next = 'leader';
                                            
                    escopo.setActualScope();

                    if (mapLeaderElectrician[contactRegion]) {							
                        var replyMsg = VINCULAR_LIDER_REGIONAL(contactRegion);

                        const leaders = Object.keys(mapLeaderElectrician[contactRegion]);

                        replyMsg += stringifyArray(leaders);
                    }
                    else {
                        var replyMsg = NOME_LIDER_NOVA_REGIONAL(contactRegion);
                    }

                    client.sendText(number, replyMsg);
                }
            }
            else if (escopo.scopeContact[number].next === 'leader') {
                const leaders = mapLeaderElectrician[escopo.scopeContact[number].region] ? Object.keys(mapLeaderElectrician[escopo.scopeContact[number].region]) : [];

                const leaderNumber = +body;
                var consistent = false;

                if (Number.isInteger(leaderNumber) && (leaderNumber >= 1 && leaderNumber <= leaders.length)) {
                    var contactLeader = leaders[leaderNumber - 1];
                    consistent = true;
                }
                else if (typeof body === 'string') {
                    var contactLeader = body.replace(' ', '');
                    consistent = true;
                }

                if (consistent) {
                    escopo.scopeContact[number] = { leader: contactLeader, ...escopo.scopeContact[number] };						

                    var url = `${backend_url}:${dbCadastroNumero}/`;

                    const contactRegion = escopo.scopeContact[number]['region'];
                    const contactNumber = escopo.scopeContact[number]['number'];

                    try {
                        axios.post(url, { region: contactRegion, leader: contactLeader, number: contactNumber }).then(response => {
                            var obj = response.data;
    
                            if (obj.code === 200) {
                                client.sendText(number, Constants.NUMERO_ADICIONADO);
                            }
                            if (obj.code === 400) {
                                client.sendText(number, Constants.NUMERO_JA_CADASTRADO);
                            }
                        }).catch(
                            err => {
                                client.sendText(number, Constants.TEMPO_DE_RESPOSTA_EXCEDIDO);
                            }
                        );
                    }
                    catch (erro) {
                        console.log(erro);
                    }						

                    escopo.scopeContact[number] = false;
                    this.continue = false;
                    escopo.setActualScope();
                }
            }
        } else if (data.type === 'vcard') {
            const vcard = data.body;
            const contactNumber = vcard.match(/([0-9]{12,13})/g);
            console.log(this.instance,contactNumber[0]);

            escopo.scopeContact[number] = { number: contactNumber[0], next: 'region' };
            escopo.setActualScope();

            var replyMsg = Constants.VINCULO_NUMERO_REGIONAL;
            var regions = Object.keys(mapLeaderElectrician);
            replyMsg += stringifyArray(regions);
            client.sendText(number, replyMsg);
        }
        else
        {
            var numberToAdd = getArg(body);

            var command = body.toLowerCase();
            command = command.split('@')[1];
            command = command.split(' ')[0];
            
            log(region, leader, number, command, numberToAdd);

            escopo.scopeContact[number] = { number: numberToAdd, next: 'region' };
            escopo.setActualScope();

            var replyMsg = Constants.VINCULO_NUMERO_REGIONAL;
            var regions = Object.keys(mapLeaderElectrician);

            replyMsg += stringifyArray(regions);
            client.sendText(number, replyMsg);
        }
    }

    checar (data) {
        var comandoRecebido = data.body.split(' ')[0];
        
        if (!numerosPermitidosCadastro.includes(data.from.split('@')[0])) return false;

        return comandoRecebido.toUpperCase().startsWith(this.seletor.toUpperCase()) || this.continue || data.type === 'vcard';
    }
}

module.exports = ComandoNum;