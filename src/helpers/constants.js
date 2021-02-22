// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const Constants = {
    COMANDO_NAO_ENCONTRADO: 'Comando não encontrado! Digite @ajuda para conhecer os comandos existentes',
    SISTEMA_OPERANDO: '@pong - sistema operando!',
    SALVAR_ARQUIVOS_NS: 'A partir de agora irei salvar arquivos da nota de serviço ',
    NUMERO_ADICIONADO: 'Número adicionado ao banco de dados.',
    VINCULO_NUMERO_REGIONAL: 'Você quer vincular este número a qual regional?\n',
    TEMPO_DE_RESPOSTA_EXCEDIDO: 'Tempo de resposta excedido, aguarde uns minutos e tente novamente.',
    NUMERO_JA_CADASTRADO: 'Número já cadastrado no banco de dados.',
    INST_NAO_ATENDE_CRITERIO: 'Nenhuma instalação atende ao critério de busca',
    BUSCANDO_100KWH_50M: '*Buscando instalações faturando até 100kWh em um raio de 50 metros próximos a você.*',
    BUSCANDO_1000KWH_1000M: '*Buscando instalações faturando até 1000kWh em um raio de 1000 metros próximos a você.*',
    BUSCANDO_APTO_100M: '*Buscando instalações aptas a corte em um raio de 100 metros próximos a você.*',
    BUSCANDO_VIZINHOS: '*Buscando os medidores vizinhos anteriores e posteriores ao medidor informado:*\n',
    CLIENTE_NAO_ENCONTRADO: '*Cliente Não Encontrado*',
    APTO_CORTE: '*Cliente está apto a corte!*',
    NAO_APTO_CORTE:  '*Cliente não está apto a corte.*',
    AJUDA: 'ℹ️ *Comandos Disponíveis* ℹ️\n' +
        '*@ping* Testa se o sistema está funcionando.\n' +
        '*@ns nota-de-serviço* Informa de qual Nota de Serviço são as fotos a serem enviadas em seguida.\n' +
        '*@inst instalação* Envia as informações da instalação informada.\n' +
        '*@med medidor* Envia as informações da instalação onde o medidor informado está instalado.\n'+
        '*@viz medidor* Busca informações dos medidores vizinhos ao medidor informado.\n' + 
        '*@aptocorte instalação* Informa se a instalação informada está apta a ser cortada',
    TIPO_BUSCA_LOC: '*Tipos de buscas disponíveis:*\n'+
        '1 - Clientes faturando até 1000kWh em um raio de 1000 metros\n'+
        '2 - Clientes aptos a corte em um raio de 100 metros.\n\n'+
        'Digite o número referente à opção desejada',
    /*TIPO_BUSCA_LOC2: '*Tipos de buscas disponíveis:*\n'+
        '1 - Clientes faturando até 100kWh em um raio de 50 metros\n'+
        '2 - Clientes aptos a corte em um raio de 100 metros.\n'+
        '3 - Defeitos do PANOP em um raio de 3km.\n\n' +
        'Digite o número referente à opção desejada',*/
    ERRO_ACONTECEU: 'Algum erro aconteceu, tente novamente mais tarde!',
    ROTEIRO_NAO_ENCONTRADO: '*Roteiro de Leitura Não Encontrado*',
    DIRETORIO_MEDIA: '/home/tomas/rendoc/src/cdn/img/',
    MEDIDORES_ANTERIORES: 'Medidores Anteriores:',
    MEDIDORES_POSTERIORES: 'Medidores Posteriores',
    SCOPE_CREATED: '[Energy Link] Scope Object Created At',
    DEFAULT: 'default',
    MESSAGE: 'message',
    SIGKILL: 'SIGKILL'
}

module.exports = Constants;