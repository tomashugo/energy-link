// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const axios = require('axios').default;
const fs = require('fs');
const mime = require('mime');
const { getArg, log, stringifyArray, makeid, bufferIt, unBufferIt, retornoDaApi, minToMs, getMapLeaderElectrician } = require('./helpers');
var schedule = require('node-schedule');
var sizeof = require('object-sizeof');
const cp = require('child_process');
const path = require('path');
const Cliente = require('./models/Cliente');
const Log = require('./models/Log');
const ContainerDeComandos = require('./containers/ContainerDeComandos')
const Comando = require('./models/Comando');
const ClienteService = require('./services/ClienteService');
const AutoMlService = require('./services/AutoMlService');
const Escopo = require('./services/Escopo');
const Constants = require('./helpers/constants');
const Colors = require('./helpers/colors');
const { NOME_LIDER_NOVA_REGIONAL, INST_ENCONTRADAS, VINCULAR_LIDER_REGIONAL, ENERGY_LINK } = require('./helpers/constantFunctions');
const { ScopeDatabaseModel } = require('../db');
const config = require('config');

var dbPort = config.get('system.dbPort');

getMapLeaderElectrician(dbPort).then(retorno => {
	mapLeaderElectrician = retorno;
});

schedule.scheduleJob('*/5 * * * *', function () {
	getMapLeaderElectrician(dbPort).then(retorno => {
		mapLeaderElectrician = retorno;
	});;
});

class EnergyLink {
	constructor (instance, searchPort, client) {
		const clienteService = new ClienteService(searchPort);

		const ajuda = new Comando(
			'@ajuda',
			(client, number) => {
				const msg = Constants.AJUDA;
				client.sendText(number, msg);
			},1);

		const ping = new Comando(
			'@ping',
			(client, number) => {			
				client.sendText(number, Constants.SISTEMA_OPERANDO);						
			},1);
		
		const inst = new Comando(
			'@inst', (client, number, data) => {
				var inst = data.body.split(" ")[1];
				
				clienteService.getClienteInst(inst)
					.then(retornoDaApi)
					.then(retorno => retorno(client,number));	
			}, 1);

		const med = new Comando(
			'@med', (client, number, data) => {
				var med = data.body.split(" ")[1];

				clienteService.getClienteMed(med)
					.then(retornoDaApi)
					.then(retorno => retorno(client,number));	
			}, 1);

		const viz = new Comando (
			'@viz', (client, number, data) => {
				var med = data.body.split(" ")[1];

				clienteService.getMedidoresVizinhos(med)
					.then(retorno => {
						client.sendText(number, retorno);
					})
			}, 1);

		this.escopo = new Escopo(instance, dbPort);
		this.container = new ContainerDeComandos();
		this.container.adicionarComando([ajuda, ping, inst, med, viz]);

		this.autoMlService = new AutoMlService();
			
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

	liveLocationCallback (instance) {
		return function (currentLiveLocation) {			
			console.log(`${ENERGY_LINK(instance)} liveLocationCallback()\t${currentLiveLocation.id}\t${currentLiveLocation.lat}\t${currentLiveLocation.lng}`);						

			if (scopeLiveLocation[currentLiveLocation.id]) {
				scopeLiveLocation[currentLiveLocation.id] = false;

				var data = new Date().toLocaleString(config.get('system.language'), { timeZone: config.get('system.timeZone') });
				var telephoneNumber = currentLiveLocation.id.split('@')[0];

				var latlng	= `${data}\t${telephoneNumber}\t${currentLiveLocation.lat}\t${currentLiveLocation.lng}\n`;

				fs.appendFile('/home/tomas/log/latlng.txt', latlng, function (err) {
					if (err) throw err;
				});		

				scopeLastLiveLocation[currentLiveLocation.id] = new Date();
								
				setTimeout(() => {
					scopeLiveLocation[currentLiveLocation.id] = true;
				}, minToMs(2));
			}
		}
	}	

	handler(client, data) {
		const prettyNumber = data.from.split('@')[0];

		console.log(`${ENERGY_LINK(this.instance)} handler() - receiving message from ${prettyNumber}`);

		var logObject = new Log(this.instance, this.getLeader(prettyNumber).leader, prettyNumber);

		/*var liveLocationNumbers = Object.keys(scopeLiveLocation);

		liveLocationNumbers.forEach(number => {
			if (!scopeLiveLocationPromise[number]) {
				console.log(`\t${ENERGY_LINK(this.instance)} Restoring Live Location from ${number}`);
				scopeLiveLocationPromise[number] = client.onLiveLocation(number, this.liveLocationCallback(this.instance));						
				scopeLiveLocation[number] = true;
				setActualScope(this.instance, scopeInst, scopeContact, scopeLoc, scopeLiveLocation);
				
				var randomNumber = Math.random();
				randomNumber = randomNumber * 1000 * 60;
				randomNumber = Math.floor(randomNumber);

				setTimeout(
					function () {
						setInterval( 
							function(){ 
								client.forceUpdateLiveLocation(number) 
							}, 
						minToMs(5))
					},
					randomNumber
				);
				
			}
		});*/

		if (this.getLeader(prettyNumber).leader) {
			if(data.shareDuration && false){
				console.log(`\t${ENERGY_LINK(this.instance)} Receiving a Live Location object from ${data.from}...`);

				if (!scopeLiveLocationPromise[data.from]) {
					scopeLiveLocation[data.from] = true;				
					setActualScope(this.instance, scopeInst, scopeContact, scopeLoc, scopeLiveLocation);

					scopeLiveLocationPromise[data.from] = client.onLiveLocation(data.from, this.liveLocationCallback(this.instance));						

					setInterval( 
						function(){ 
							client.forceUpdateLiveLocation(data.from);
						}, 
					minToMs(5));	
				} else {
					console.log(`\t\t${ENERGY_LINK(this.instance)} Need to restore Live Location of ${data.from}`);
					scopeLiveLocation[data.from] = false;
				}
			}

			var { leader, region } = this.getLeader(prettyNumber);

			const { body } = data;
			const number = data.from;

			if (data.type === 'vcard') {
				const vcard = data.body;
				const contactNumber = vcard.match(/([0-9]{12,13})/g);
				console.log(this.instance,contactNumber[0]);

				this.escopo.scopeContact[number] = { number: contactNumber[0], next: 'region' };
				//setActualScope(this.instance, scopeInst, scopeContact, scopeLoc, scopeLiveLocation);
				this.escopo.setActualScope();

				var replyMsg = Constants.VINCULO_NUMERO_REGIONAL;
				var regions = Object.keys(mapLeaderElectrician);
				replyMsg += stringifyArray(regions);
				client.sendText(number, replyMsg);
			}
			else if (data.lat && data.lng && !data.shareDuration) {
				console.log(this.instance, data.lat, data.lng);

				this.escopo.scopeLoc[number] = {lat: data.lat, lng: data.lng};

				var replyMsg = Constants.TIPO_BUSCA_LOC;

				if (this.getLeader(prettyNumber).leader === 'Tomas') {
					replyMsg = Constants.TIPO_BUSCA_LOC2;
				}
					
				client.sendText(number, replyMsg);					
				
				this.escopo.setActualScope();
			}
			else if (data.mimetype) {
				console.log(this.instance, sizeof(data))

				if (region != 'Indica' && region != 'Elcca') {
					console.log(number);					
					this.image(client, data);					
				}
			}
			else if (this.escopo.scopeLoc[number]) {
				const loc = +body;

				var { lat, lng } = this.escopo.scopeLoc[number];
				
				if (loc === 1) {
					var url = `http://localhost:${this.searchPort}/loc`;
					client.simulateTyping(number, true);
					client.sendText(number, Constants.BUSCANDO_1000KWH_1000M);

					this.getNear(client, number, url, lat, lng, this.searchPort);
					log(region, leader, prettyNumber, 'location', '');
				}

				if (loc === 2) {
					var url = `http://localhost:${config.get('system.dbCobranca')}/loc`;
					client.simulateTyping(number, true);
					client.sendText(number, Constants.BUSCANDO_APTO_100M);

					this.getNear(client, number, url, lat, lng, this.searchPort);
					log(region, leader, prettyNumber, 'location-cobranca', '');
				}

				if (loc === 3 && false) {
					var url = 'http://localhost:7701/loc';
					client.sendText(number, `Buscando defeitos do PANOP em um raio de 3km`);

					axios.post(url, { lat, lng }).then(response => {
						var objs = response.data;
			
						client.sendText(number, `*${objs.length}* defeitos encontrados`);

						objs.forEach(obj => {
							var replyMsg = `*Equipamento:* ${obj.equipamento}\n` +
							`*Alimentador (SE):* ${obj.alimentador} (${obj.subestacao})\n` +
							`*Tipo de Placa:* ${obj.tipoPlaca} (${obj.descricaoPlaca})\n` +
							`*Criticidade:* ${obj.criticidade}\n` +
							`*Responsável Atual:* ${obj.responsavel}\n`+
							`*Data de Inserção da Placa:* ${obj.dataInsercaoPlaca} (${obj.quantidadeDias} dias)\n` +
							`*Endereço:* ${obj.endereco}\n\n` +
							`*Observação:* ${obj.observacao}`;

							client.sendText(number, replyMsg);
							client.sendLocation(number, obj.lat, obj.lng, obj.equipamento);							
						});			
					}).catch(
						err => {
							client.sendText(number, Constants.TEMPO_DE_RESPOSTA_EXCEDIDO);
							client.simulateTyping(number, true);
						}
					);

					log(region, leader, prettyNumber, 'panop', '');
				}

				this.escopo.scopeLoc[number] = false;
			}
			else if (this.escopo.scopeContact[number]) {
				if (this.escopo.scopeContact[number].next === 'region') {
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
						this.escopo.scopeContact[number] = { ...this.escopo.scopeContact[number], region: contactRegion };
						this.escopo.scopeContact[number].next = 'leader';
												
						this.escopo.setActualScope();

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
				else if (this.escopo.scopeContact[number].next === 'leader') {
					const leaders = mapLeaderElectrician[this.escopo.scopeContact[number].region] ? Object.keys(mapLeaderElectrician[this.escopo.scopeContact[number].region]) : [];

					const leaderNumber = +body;

					var consistent = false;

					if (Number.isInteger(leaderNumber) && (leaderNumber >= 1 && leaderNumber <= leaders.length)) {
						var contactLeader = leaders[leaderNumber - 1];
						consistent = true;
					}
					else if (typeof body === 'string') {
						var contactLeader = body.replace(" ", "");
						consistent = true;
					}

					if (consistent) {
						this.escopo.scopeContact[number] = { leader: contactLeader, ...this.escopo.scopeContact[number] };						

						var url = `http://localhost:${config.get('system.dbCadastroNumero')}/`;

						const contactRegion = this.escopo.scopeContact[number]['region'];
						const contactNumber = this.escopo.scopeContact[number]['number'];

						console.log(this.instance, contactRegion, contactLeader, contactNumber);

						try {
							axios.post(url, { region: contactRegion, leader: contactLeader, number: contactNumber }).then(response => {
								var obj = response.data;
		
								if (obj.code === 200) {
									client.sendText(number, Constants.NUMERO_ADICIONADO);
									getMapLeaderElectrician(dbPort);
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

						this.escopo.scopeContact[number] = false;
						this.escopo.setActualScope();
					}
				}
			}
			else {
				this.container.loopDeComandos(data).forEach(
					comando => {
						comando.setLogObject(logObject);
						comando.executar(client, number, data);
						body = '';
					}
				);

				switch (true) {					
					case body.toUpperCase().startsWith('@NS '):
						if (region != 'Indica' && region != 'Elcca') {
							var ns = getArg(body);
							this.escopo.scopeInst[number] = ns;

							this.escopo.setActualScope();

							var replyMsg = Constants.SALVAR_ARQUIVOS_NS + ns;
							client.sendText(number, replyMsg);

							log(region, leader, prettyNumber, 'ns', ns);
							console.log(this.instance, "@ns", ns);
						}
						break;
					case body.toUpperCase().startsWith('@NUM '):
						var numberToAdd = getArg(body);
						console.log(numberToAdd);

						var command = body.toLowerCase();
						command = command.split('@')[1];
						command = command.split(" ")[0];

						log(region, leader, prettyNumber, command, numberToAdd);

						console.log(command, numberToAdd);

						this.escopo.scopeContact[number] = { number: numberToAdd, next: 'region' };
						this.escopo.setActualScope();

						var replyMsg = Constants.VINCULO_NUMERO_REGIONAL;
						var regions = Object.keys(mapLeaderElectrician);

						replyMsg += stringifyArray(regions);
						client.sendText(number, replyMsg);

						break;
					case body.toUpperCase().startsWith('@APTOCORTE '):
						var inst = getArg(body); 
	 
						var command = body.toLowerCase();
						command = command.split('@')[1];
						command = command.split(" ")[0];
	
						console.log(command, inst);
						
						var url = `http://localhost:${config.get('system.dbCobranca')}/inst`;

						log(region, leader, prettyNumber, command, inst);
						
						axios.post(url, { q: inst, port: this.searchPort }).then(response => {        
							var obj = response.data;
				
							if (Object.keys(obj).length != 0) {               
								const replyMsg = Constants.APTO_CORTE;
								client.sendText(number, replyMsg);
								
								this.sendInstInfo(client, number, obj);
								console.log(obj);
							}
							else {
								const replyMsg = Constants.NAO_APTO_CORTE;
								client.sendText(number, replyMsg);
							}
						});
						
					break;
					case body.startsWith('@'):
						var replyMsg = Constants.COMANDO_NAO_ENCONTRADO;
						client.sendText(number, replyMsg);
						break;
					default:
						break;
				}
			}
		}
	}

	async sendInstInfo(client, number, obj, coord = false) {
		const clienteSap = new Cliente(obj);
		client.sendText(number, clienteSap.toString());

		if (coord) {
			const geoLocalizacao = coord.replace(/,/g, '.').replace(/[0-9](-)/g, ',-');

			var lat = Number(geoLocalizacao.split(',')[0]);
			var long = Number(geoLocalizacao.split(',')[1]);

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

	async saveImage(client, message, filename) {
		const helpersDirectory = path.join(__dirname,'helpers');
		const preCompute = cp.fork(path.join(helpersDirectory,'decryptMedia.js'));
		var mimetype = message.mimetype;

		preCompute.send(message);

		preCompute.on('message', (mediaData) => {
			const compute = cp.fork(path.join(helpersDirectory,'saveImage.js'));
	
			compute.send({filename, mediaData, mimetype});
	
			compute.on('message', (response) => {
				var obj = response;
	
				if (obj.code === 200) {
					client.reply(message.from, obj.msg, message.id);												
				}					
				compute.kill('SIGKILL');
			});
	
			preCompute.kill('SIGKILL');
		});

		return true;
	}

	async image(client, message) {
		if (message.mimetype) {
			var number = message.chatId.split('@')[0];
			var leader = this.getLeader(number).leader;
			var region = this.getLeader(number).region;
			var actualScope = this.escopo.scopeInst[message.from] ? this.escopo.scopeInst[message.from] : "default";

			var directorySender = path.join(Constants.DIRETORIO_MEDIA,region,leader,number,actualScope);

			if (!fs.existsSync(directorySender)) {
				try {
					fs.mkdir(directorySender, { recursive: true }, err => { });
				}
				catch (e) {
					console.log(this.instance, "deu erro", e);
				}
			}

			const filename = path.join(directorySender,`${makeid(10)}.${mime.extension(message.mimetype)}`);
			this.saveImage(client, message, filename);
		}
		return true;
	}	
}

module.exports = EnergyLink;