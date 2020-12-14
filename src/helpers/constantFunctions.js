// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const Colors = require('./colors');

const INST_ENCONTRADAS = (qtd) => `${qtd} instalações encontradas!`;
const VINCULAR_LIDER_REGIONAL = (regional) => `Você quer vincular este número a qual Líder da regional *${regional}*?\n`;
const NOME_LIDER_NOVA_REGIONAL = (regional) => `Digite o nome do líder da nova regional *${regional}* que você quer adicionar este número`;
const ENERGY_LINK = (regional) => `${Colors.BgBlue}${Colors.FgWhite}[Energy Link ${regional}]${Colors.Reset}`;

module.exports = {
    INST_ENCONTRADAS,
    VINCULAR_LIDER_REGIONAL,
    NOME_LIDER_NOVA_REGIONAL,
    ENERGY_LINK
}