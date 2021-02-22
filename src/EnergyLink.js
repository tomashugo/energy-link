// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

// módulos públicos
const axios 	= require('axios').default;
var schedule 	= require('node-schedule');
const config 	= require('config');

// funções e constantes helpers
const { log, getMapLeaderElectrician } 		= require('./helpers');
const { INST_ENCONTRADAS, ENERGY_LINK } 	= require('./helpers/constantFunctions');
const Constants 							= require('./helpers/constants');

// modelos
const Cliente 	= require('./models/Cliente');
const Log 		= require('./models/Log');

// containers
const ContainerDeComandos 	= require('./containers/ContainerDeComandos');

// serviços
const ClienteService = require('./services/ClienteService');
const Escopo 		 = require('./services/Escopo');
const MediaService   = require('./services/MediaService');

// comandos
const ComandoAjuda 		= require('./models/comandos/ComandoAjuda');
const ComandoPing 		= require('./models/comandos/ComandoPing');
const ComandoInst 		= require('./models/comandos/ComandoInst');
const ComandoMed 		= require('./models/comandos/ComandoMed');
const ComandoViz 		= require('./models/comandos/ComandoViz');
const ComandoAptoCorte 	= require('./models/comandos/ComandoAptoCorte');
const ComandoMedia		= require('./models/comandos/ComandoMedia');
const ComandoNum		= require('./models/comandos/ComandoNum');

// configs
const dbPort 			= config.get('system.dbPort');
const backend_url 		= config.get('backend.url');
const rotaLocalizacao 	= config.get('backend.rotaLocalizacao');

getMapLeaderElectrician(dbPort).then(retorno => {
	mapLeaderElectrician = retorno;
});

schedule.scheduleJob('*/5 * * * *', function () {
	getMapLeaderElectrician(dbPort).then(retorno => {
		mapLeaderElectrician = retorno;
	});
});

class EnergyLink {
	constructor (instance, searchPort, client) {
		this.escopo 			= new Escopo(instance, dbPort);

		this.clienteService 	= new ClienteService(searchPort);
		this.mediaService		= new MediaService(this.escopo);
		
		this.dbCobranca 		= config.get('system.dbCobranca');
		this.dbCadastroNumero 	= config.get('system.dbCadastroNumero');

		const ajuda 	= new ComandoAjuda();
		const ping 		= new ComandoPing();
		const inst 		= new ComandoInst();
		const med 		= new ComandoMed();
		const viz 		= new ComandoViz();
		const media		= new ComandoMedia();
		const aptoCorte = new ComandoAptoCorte(searchPort);
		const num		= new ComandoNum();

		this.container 	= new ContainerDeComandos();
		this.container.adicionarComando([ajuda, ping, inst, med, viz, aptoCorte, media, num]);

		this.instance = instance;
		this.searchPort = searchPort;
		this.client = client;
		this.escopo.getActualScope();

		//schedule.scheduleJob('*/5 * * * *', this.escopo.checkScopeLastLiveLocation(this.client));
	}

	getLeader(number) {
		var leader = null;
		var region = null;

		for (var [key, value] of Object.entries(mapLeaderElectrician)) {
			for (var [subKey, subValue] of Object.entries(value)) {
				if (subValue.includes(number)) {
					leader = subKey;
					region = key;
				}
			}
		}

		return { leader, region };
	}	

	handler(client, data) {		
		const { from, body } = data;
		const number = from;
		const prettyNumber = number.split('@')[0];
		var { leader, region } = this.getLeader(prettyNumber);

		console.log(`${ENERGY_LINK(this.instance)} handler() - receiving message from ${prettyNumber}`);

		var logObject = new Log(this.instance, this.getLeader(prettyNumber).leader, prettyNumber);		

		if (leader) {
			console.log('from', number);
			
			if (data.lat && data.lng && !data.shareDuration) {
				console.log(this.instance, data.lat, data.lng);

				this.escopo.scopeLoc[number] = {lat: data.lat, lng: data.lng};

				var replyMsg = Constants.TIPO_BUSCA_LOC;
				
				client.sendText(number, replyMsg);					
				
				this.escopo.setActualScope();
			}
			else if (this.escopo.scopeLoc[number]) {
				const loc = +body;

				var { lat, lng } = this.escopo.scopeLoc[number];
				
				if (loc === 1) {
					var url = `${backend_url}:${this.searchPort}/${rotaLocalizacao}`;
					client.simulateTyping(number, true);
					client.sendText(number, Constants.BUSCANDO_1000KWH_1000M);

					this.getNear(client, number, url, lat, lng, this.searchPort);
					log(region, leader, prettyNumber, 'location', '');
				}

				if (loc === 2) {
					var url = `${backend_url}:${this.dbCobranca}/${rotaLocalizacao}`;
					client.simulateTyping(number, true);
					client.sendText(number, Constants.BUSCANDO_APTO_100M);

					this.getNear(client, number, url, lat, lng, this.searchPort);
					log(region, leader, prettyNumber, 'location-cobranca', '');
				}				

				this.escopo.scopeLoc[number] = false;
			}
			else {
				let comandoEncontrado = false;
				this.container.loopDeComandos(data).forEach(
					comando => {
						comandoEncontrado = true;
						comando.setLogObject(logObject);
						comando.executar(client, number, data, this.clienteService, this.escopo, {leader, region}, mapLeaderElectrician);
						body = '';
					}
				);

				if (!comandoEncontrado && body.startsWith('@')) {
					var replyMsg = Constants.COMANDO_NAO_ENCONTRADO;
					client.sendText(number, replyMsg);
				}				
			}
		}
	}

	async sendInstInfo(client, number, obj, coord = false) {
		const clienteSap = new Cliente(obj);
		client.sendText(number, clienteSap.toString());

		if (coord) {
			const geoLocalizacao = coord.replace(/,/g, '.').replace(/[0-9](-)/g, ',-');

			var lat 	= Number(geoLocalizacao.split(',')[0]);
			var long 	= Number(geoLocalizacao.split(',')[1]);

			client.sendLocation(number, lat, long, lat + "," + long);
		}
	}

	async getNear(client, number, url, lat, lng) {
		axios.post(url, { lat, lng, dist: 0.05, port: this.searchPort }).then(response => {
			console.log(response.data, lat, lng);
			var objs = response.data;

			var keys = Object.keys(objs);
			if (keys.length > 0)
				client.sendText(number, INST_ENCONTRADAS(keys.length));
			else
				client.sendText(number, Constants.INST_NAO_ATENDE_CRITERIO);

			keys.forEach(key => {
				var obj = objs[key];
				this.sendInstInfo(client, number, obj);
			});

			client.simulateTyping(number, true);
		}).catch(
			err => {
				client.sendText(number, Constants.TEMPO_DE_RESPOSTA_EXCEDIDO);
			}
		);
	}
}

module.exports = EnergyLink;