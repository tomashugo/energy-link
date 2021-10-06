// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

// módulos públicos
var schedule = require('node-schedule');
const config = require('config');

// funções e constantes helpers
const { ENERGY_LINK } = require('./helpers/constantFunctions');
const Constants = require('./helpers/constants');

// modelos
const Log = require('./models/Log');

// containers
const ContainerDeComandos = require('./containers/ContainerDeComandos');

// serviços
const ClienteService = require('./services/ClienteService');
const Escopo = require('./services/Escopo');
const MediaService = require('./services/MediaService');

// comandos
const ComandoAjuda = require('./models/comandos/ComandoAjuda');
const ComandoPing = require('./models/comandos/ComandoPing');
const ComandoInst = require('./models/comandos/ComandoInst');
const ComandoMed = require('./models/comandos/ComandoMed');
const ComandoViz = require('./models/comandos/ComandoViz');
const ComandoZNA = require('./models/comandos/ComandoZNA');
const ComandoAptoCorte = require('./models/comandos/ComandoAptoCorte');
//const ComandoMedia			= require('./models/comandos/ComandoMedia');
const ComandoNum = require('./models/comandos/ComandoNum');
const ComandoLocalizacao = require('./models/comandos/ComandoLocalizacao');
const PermissionService = require('./services/PermissionService');

// configs
const dbPort = config.get('system.dbPort');

class EnergyLink {
  constructor(instance, searchPort, client) {
    this.escopo = new Escopo(instance, dbPort);

    this.clienteService = new ClienteService(searchPort);
    this.mediaService = new MediaService(this.escopo);
    this.permissionService = new PermissionService(dbPort);

    schedule.scheduleJob(
      '*/5 * * * *',
      function (permissionService) {
        permissionService.getMapLeaderElectrician();
      }.bind(null, this.permissionService)
    );

    this.dbCobranca = config.get('system.dbCobranca');
    this.dbCadastroNumero = config.get('system.dbCadastroNumero');

    const zna = new ComandoZNA();
    const ajuda = new ComandoAjuda();
    const ping = new ComandoPing();
    const inst = new ComandoInst();
    const med = new ComandoMed();
    const viz = new ComandoViz();
    //const media			= new ComandoMedia();
    const aptoCorte = new ComandoAptoCorte(searchPort);
    const num = new ComandoNum();
    const localizacao = new ComandoLocalizacao(searchPort);

    this.container = new ContainerDeComandos();
    //this.container.adicionarComando([ajuda, ping, inst, med, viz, aptoCorte, media, num, localizacao]);
    this.container.adicionarComando([
      ajuda,
      ping,
      inst,
      med,
      viz,
      aptoCorte,
      num,
      localizacao,
      zna,
    ]);

    this.instance = instance;
    this.searchPort = searchPort;
    this.client = client;
    this.escopo.getActualScope();
  }

  handler(client, data) {
    const { from, body } = data;
    const number = from;
    const prettyNumber = number.split('@')[0];

    var { leader, region } = this.permissionService.getLeader(prettyNumber);

    console.log(
      `${ENERGY_LINK(
        this.instance
      )} handler() - receiving message from ${prettyNumber}`
    );

    if (leader) {
      const logObject = new Log(
        this.instance,
        this.permissionService.getLeader(prettyNumber).leader,
        prettyNumber
      );
      let comandoEncontrado = false;
      this.container.loopDeComandos(data).forEach((comando) => {
        comandoEncontrado = true;
        comando.setLogObject(logObject);
        comando.executar(
          client,
          number,
          data,
          this.clienteService,
          this.escopo,
          { leader, region },
          this.permissionService.mapLeaderElectrician
        );
      });

      if (!comandoEncontrado && body.startsWith('@')) {
        var replyMsg = Constants.COMANDO_NAO_ENCONTRADO;
        client.sendText(number, replyMsg);
      }
    }
  }
}

module.exports = EnergyLink;
