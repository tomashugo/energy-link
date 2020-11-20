const axios = require('axios').default;
const fs = require('fs');
const mime = require('mime');
const { getArg, log, stringifyArray, makeid, bufferIt, unBufferIt, retornoDaApi } = require('./helpers');
var schedule = require('node-schedule');
var sizeof = require('object-sizeof');
const mongoose = require('mongoose');
const cp = require('child_process');
const path = require('path');
const Cliente = require('./models/Cliente');
const ContainerDeComandos = require('./containers/ContainerDeComandos')
const Comando = require('./models/Comando');
const ClienteService = require('./services/ClienteService');
const Escopo = require('./services/Escopo');

const COMANDO_NAO_ENCONTRADO = "Comando não encontrado! Digite @ajuda para conhecer os comandos existentes";
const SISTEMA_OPERANDO = "@pong - sistema operando!";
const SALVAR_ARQUIVOS_NS = "A partir de agora irei salvar arquivos da nota de serviço ";
const NUMERO_ADICIONADO = "Número adicionado ao banco de dados.";
const VINCULO_NUMERO_REGIONAL = "Você quer vincular este número a qual regional?\n";
const TEMPO_DE_RESPOSTA_EXCEDIDO = "Tempo de resposta excedido, aguarde uns minutos e tente novamente.";
const NUMERO_JA_CADASTRADO = "Número já estava cadastrado no banco de dados.";
const INST_NAO_ATENDE_CRITERIO = "Nenhuma instalação atende ao critério de busca";
const BUSCANDO_100KWH_50M = "*Buscando instalações faturando até 100kWh em um raio de 50 metros próximos a você.*";
const BUSCANDO_VIZINHOS = "*Buscando os medidores vizinhos anteriores e posteriores ao medidor informado:*\n";

var scopeInst = {

};

var scopeContact = {

};

const mapLeaderElectrician = {
	
};


mongoose.connect('mongodb://localhost:27017/test', {useNewUrlParser: true, useUnifiedTopology: true});
var Schema = mongoose.Schema;

var scopeDatabaseModel = new Schema({
    Instance: String,
    scopeInst: Buffer,
    scopeContact: Buffer
});

const ScopeDatabaseModel = mongoose.model('ScopeDatabaseModel', scopeDatabaseModel);

var dbPort = 7790;

async function getMapLeaderElectrician() {
	var url = 'http://localhost:' + dbPort + '/';

	axios.get(url, {
		'maxBodyLength': Infinity,
		'maxContentLength': Infinity,
	}).then(response => {
		var obj = response.data;

		obj.forEach((element) => {
			const region = element.region;
			const leader = element.leader;
			const number = element.number;

			if (!mapLeaderElectrician[region]) {
				mapLeaderElectrician[region] = {};
			}

			if (!mapLeaderElectrician[region][leader])
				mapLeaderElectrician[region][leader] = [];

			mapLeaderElectrician[region][leader].push(number);
		})
	});
}

async function getActualScope (instance) {
	ScopeDatabaseModel.find({Instance: instance}).exec().then(responses => {
		if (responses.length) {
			responses.forEach(r => {
				scopeInst = unBufferIt(r.scopeInst);
				scopeContact = unBufferIt(r.scopeContact);
			});
		}
	});
}

async function setActualScope (instance, scopeInst, scopeContact) {
	ScopeDatabaseModel.find({Instance: instance}).exec().then(responses => {
		if (responses.length) {			
			responses.forEach(r => {
				r.scopeInst = bufferIt(scopeInst);
				r.scopeContact = bufferIt(scopeContact);
				r.save();
			});
		}
		else {
			const obj = {Instance: instance, scopeInst: bufferIt(scopeInst), scopeContact: bufferIt(scopeContact)};
			const model = new ScopeDatabaseModel(obj);
			model.save().then(() => console.log('criado em',new Date()));
		}
	});
}

getMapLeaderElectrician();

schedule.scheduleJob('*/5 * * * *', function () {
	getMapLeaderElectrician();
});


class EnergyLink {
	constructor (instance, searchPort) {

		const clienteService = new ClienteService(searchPort);
		//this.escopo = new Escopo(instance,7790);
		//this.escopo.getMapLeaderElectrician();

		// schedule.scheduleJob('*/5 * * * *', function () {
		// 	this.escopo.getMapLeaderElectrician();
		// }.bind(this));

		const ajuda = new Comando(
			'@ajuda',
			(client, number) => {
				const msg = `ℹ *Comandos Disponíveis* ℹ\n` +
							`*@ping* Testa se o sistema está funcionando.\n` +
							`*@ns nota-de-serviço* Informa de qual Nota de Serviço são as fotos a serem enviadas em seguida.\n` +
							`*@inst instalação* Envia as informações da instalação informada.\n` +
							`*@med medidor* Envia as informações da instalação onde o medidor informado está instalado.\n`;
				return client.sendText(number, msg);
			},1);

		const ping = new Comando(
			'@ping',
			(client, number) => {			
				client.sendText(number, SISTEMA_OPERANDO);						
			},1);
		
		const inst = new Comando(
			'@inst', (client, number, data) => {
				var inst = data.body.split(" ")[1];

				clienteService.getClienteInst(inst)
					.then(retornoDaApi)
					.then(retorno=>retorno(client,number));	
			} ,1
		);

		const med = new Comando(
			'@med', (client, number, data) => {
				var med = data.body.split(" ")[1];

				clienteService.getClienteMed(med)
					.then(retornoDaApi)
					.then(retorno=>retorno(client,number));	
			} ,1
		);

		this.container = new ContainerDeComandos();
		this.container.adicionarComando([ajuda, ping, inst, med]);

		this.instance = instance;
		this.searchPort = searchPort;
		getActualScope (this.instance);
		//this.escopo.getActualScope();
	}

	getLeader(number) {
		var leader = null;
		var region = null;

		for (var [key, value] of Object.entries(mapLeaderElectrician)) {
		//for (var [key, value] of Object.entries(this.escopo.mapLeaderElectrician)) {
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
		const prettyNumber = data.from.split('@')[0];
		console.log(this.instance, prettyNumber);

		if (this.getLeader(prettyNumber).leader) {
			var leader = this.getLeader(prettyNumber).leader;
			var region = this.getLeader(prettyNumber).region;

			const body = data.body;
			const number = data.from;

			if (data.type === 'vcard') {
				const vcard = data.body;
				const contactNumber = vcard.match(/([0-9]{12,13})/g);
				console.log(this.instance,contactNumber[0]);

				scopeContact[number] = { number: contactNumber[0], next: 'region' };
				setActualScope(this.instance, scopeInst, scopeContact);
				//this.escopo.scopeContact[number] = { number: contactNumber[0], next: 'region' };
				//this.escopo.setActualScope();

				var replyMsg = VINCULO_NUMERO_REGIONAL;
				var regions = Object.keys(mapLeaderElectrician);
				replyMsg += stringifyArray(regions);
				client.sendText(number, replyMsg);
			}
			else if (data.lat && data.lng) {
				console.log(this.instance, data.lat, data.lng);

				var url = 'http://localhost:' + this.searchPort + '/loc';
				this.getNear(client, number, url, data.lat, data.lng);
				log(region, leader, prettyNumber, 'location', '');
			}
			else if (data.mimetype) {
				console.log(this.instance, sizeof(data))

				if (region != 'Indica') {
					this.image(client, data);
				}
			}
			else if (scopeContact[number]) {
				if (scopeContact[number].next === 'region') {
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

					console.log(this.instance, "body", body);

					if (consistent) {
						scopeContact[number] = { ...scopeContact[number], region: contactRegion };
						scopeContact[number].next = 'leader';
						// this.escopo.scopeContact[number] = { ...this.escopo.scopeContact[number], region: contactRegion };
						// this.escopo.scopeContact[number].next = 'leader';
						
						
						setActualScope(this.instance, scopeInst, scopeContact);
						// this.escopo.setActualScope();

						if (mapLeaderElectrician[contactRegion]) {
						// if (this.escopo.mapLeaderElectrician[contactRegion]) {
							var replyMsg = "Você quer vincular este número a qual Líder da regional *" + contactRegion + "*?\n";

							const leaders = Object.keys(mapLeaderElectrician[contactRegion]);
							// const leaders = Object.keys(this.escopo.mapLeaderElectrician[contactRegion]);

							replyMsg += stringifyArray(leaders);
						}
						else {
							var replyMsg = "Digite o nome do líder da nova regional *" + contactRegion + "* que você quer adicionar este número";
						}

						client.sendText(number, replyMsg);
					}
				}
				else if (scopeContact[number].next === 'leader') {
					const leaders = mapLeaderElectrician[scopeContact[number].region] ? Object.keys(mapLeaderElectrician[scopeContact[number].region]) : [];
				// else if (this.escopo.scopeContact[number].next === 'leader') {
					// const leaders = this.escopo.mapLeaderElectrician[this.escopo.scopeContact[number].region] ? 
					// 								Object.keys(this.escopo.mapLeaderElectrician[this.escopo.scopeContact[number].region]) : [];

					console.log(this.instance, leaders);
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
						scopeContact[number] = { leader: contactLeader, ...scopeContact[number] };						
						// this.escopo.scopeContact[number] = { leader: contactLeader, ...this.escopo.scopeContact[number] };						

						var url = 'http://localhost:7790/';

						const contactRegion = scopeContact[number]['region'];
						const contactNumber = scopeContact[number]['number'];
						// const contactRegion = this.escopo.scopeContact[number]['region'];
						// const contactNumber = this.escopo.scopeContact[number]['number'];

						console.log(this.instance, contactRegion, contactLeader, contactNumber);

						axios.post(url, { region: contactRegion, leader: contactLeader, number: contactNumber }).then(response => {
							var obj = response.data;

							if (obj.code === 200) {
								client.sendText(number, NUMERO_ADICIONADO);
								getMapLeaderElectrician();
								// this.escopo.getMapLeaderElectrician();
							}
							if (obj.code === 400) {
								client.sendText(number, NUMERO_JA_CADASTRADO);
							}
						}).catch(
							err => {
								client.sendText(number, TEMPO_DE_RESPOSTA_EXCEDIDO);
							}
						);

						scopeContact[number] = false;
						setActualScope(this.instance, scopeInst, scopeContact);
						// this.escopo.scopeContact[number] = false;
						// this.escopo.setActualScope();
					}
				}
			}
			else {
				this.container.loopDeComandos(data).forEach(
					comando => {
						comando.executar(client, number, data);
						body = '';
					}
				);

				switch (true) {					
					case body.toUpperCase().startsWith('@NS '):
						if (region != 'Indica' && region != 'Elcca') {
							var ns = getArg(body);
							scopeInst[number] = ns;
							// this.escopo.scopeInst[number] = ns;

							setActualScope(this.instance, scopeInst, scopeContact);
							// this.setActualScope();

							var replyMsg = SALVAR_ARQUIVOS_NS + ns;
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

						scopeContact[number] = { number: numberToAdd, next: 'region' };
						setActualScope(this.instance, scopeInst, scopeContact);
						// this.escopo.scopeContact[number] = { number: numberToAdd, next: 'region' };
						// this.escopo.setActualScope();

						var replyMsg = "Você quer vincular este número a qual regional?\n";
						var regions = Object.keys(mapLeaderElectrician);
						// var regions = Object.keys(this.escopo.mapLeaderElectrician);
						replyMsg += stringifyArray(regions);
						client.sendText(number, replyMsg);

						break;
					case body.toUpperCase().startsWith('@VIZ '):
						var med = getArg(body); 
						console.log(med);
	 
						var command = body.toLowerCase();
						command = command.split('@')[1];
						command = command.split(" ")[0];
	
						log(region, leader, prettyNumber, command, med);
	
						console.log(command, med);
						
						var url = 'http://localhost:' + this.searchPort + '/viz';
						
						this.getViz(client, number, url, med);
					break;
					case body.startsWith('@'):
						var replyMsg = COMANDO_NAO_ENCONTRADO;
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
		client.sendText(number,clienteSap.toString());

		if (coord) {
			const geoLocalizacao = coord.replace(/,/g, '.').replace(/[0-9](-)/g, ',-');

			var lat = Number(geoLocalizacao.split(',')[0]);
			var long = Number(geoLocalizacao.split(',')[1]);

			client.sendLocation(number, lat, long, lat + "," + long);
		}
	}

	async getNear(client, number, url, lat, lng) {
		client.simulateTyping(number, true);
		client.sendText(number, BUSCANDO_100KWH_50M);
		axios.post(url, { lat, lng }, { timeout: 2000 }).then(response => {
			var objs = response.data;

			var keys = Object.keys(objs);
			if (keys.length > 0)
				client.sendText(number, keys.length + " instalações encontradas!");
			else
				client.sendText(number, INST_NAO_ATENDE_CRITERIO);

			keys.forEach(key => {
				var obj = objs[key];
				this.sendInstInfo(client, number, obj);
			});

			client.simulateTyping(number, true);
		}).catch(
			err => {
				client.sendText(number, TEMPO_DE_RESPOSTA_EXCEDIDO);
				client.simulateTyping(number, true);
			}
		);
	}

	async getViz(client, number, url, med) {
		axios.post(url, { q: med }).then(response => {
			var obj = response.data;

			var replyMsg = BUSCANDO_VIZINHOS;

			if (Object.keys(obj).length != 0) {
				replyMsg += "\nMedidores Anteriores: " + obj.anteriores.join(", ");
				replyMsg += "\nMedidores Posteriores: " + obj.posteriores.join(", ");

				client.sendText(number, replyMsg);
			}
			else {
				var replyMsg = CLIENTE_NAO_ENCONTRADO;
				client.sendText(number, replyMsg);
			}
		});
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
			var actualScope = scopeInst[message.from] ? scopeInst[message.from] : "default";
			// var actualScope = this.escopo.scopeInst[message.from] ? this.escopo.scopeInst[message.from] : "default";
			// este valor deve vir de um arquivo de configuração
			var directorySender = path.join('/home/tomas/rendoc/src/cdn/img/',region,leader,number,actualScope);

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