const axios = require('axios').default;
const fs = require('fs');
const mime = require('mime');
const { getArg, log, stringifyArray, makeid, bufferIt, unBufferIt } = require('./helpers');
var schedule = require('node-schedule');
var sizeof = require('object-sizeof');
const mongoose = require('mongoose');
const cp = require('child_process');


const CLIENTE_NAO_ENCONTRADO = "Cliente não encontrado";
const COMANDO_NAO_ENCONTRADO = "Comando não encontrado! Digite @ajuda para conhecer os comandos existentes";
const SISTEMA_OPERANDO = "@pong - sistema operando!";
const SALVAR_ARQUIVOS_NS = "A partir de agora irei salvar arquivos da nota de serviço ";
const NUMERO_ADICIONADO = "Número adicionado ao banco de dados.";
const VINCULO_NUMERO_REGIONAL = "Você quer vincular este número a qual regional?\n";
const TEMPO_DE_RESPOSTA_EXCEDIDO = "Tempo de resposta excedido, aguarde uns minutos e tente novamente.";
const NUMERO_JA_CADASTRADO = "Número já estava cadastrado no banco de dados.";
const INST_NAO_ATENDE_CRITERIO = "Nenhuma instalação atende ao critério de busca";
const BUSCANDO_100KWH_50M = "*Buscando instalações faturando até 100kWh em um raio de 50 metros próximos a você.*";
const CONSUMO_ESTIMADO = "\n\n*_ATENÇÃO_! Esta instalação faturou por estimativa no último mês*";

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

//var searchPort = 7788;
var mediaPort = 7799;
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

    static setInstance (arg) {
		this.instance = arg;
		
		getActualScope (this.instance);
    }

    static setSearchPort (arg) {
        this.searchPort = arg;
    }

	static getLeader(number) {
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

	static handler(client, data, wa) {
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

				var replyMsg = VINCULO_NUMERO_REGIONAL;
				var regions = Object.keys(mapLeaderElectrician);
				replyMsg += stringifyArray(regions);
				client.sendText(number, replyMsg);
			}
			else if (data.lat && data.lng) {
				console.log(this.instance, data.lat, data.lng);

				//console.log(this.instance, data);

				var url = 'http://localhost:' + this.searchPort + '/loc';
				this.getNear(client, number, url, data.lat, data.lng);
				log(region, leader, prettyNumber, 'location', '');
			}
			else if (data.mimetype) {
				console.log(this.instance, sizeof(data))

				if (region != 'Indica') {
					this.image(client, data, wa);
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

						setActualScope(this.instance, scopeInst, scopeContact);

						if (mapLeaderElectrician[contactRegion]) {
							var replyMsg = "Você quer vincular este número a qual Líder da regional *" + contactRegion + "*?\n";

							const leaders = Object.keys(mapLeaderElectrician[contactRegion]);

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

						var url = 'http://localhost:7790/';

						const contactRegion = scopeContact[number]['region'];
						const contactNumber = scopeContact[number]['number'];

						console.log(this.instance, contactRegion, contactLeader, contactNumber);

						axios.post(url, { region: contactRegion, leader: contactLeader, number: contactNumber }).then(response => {
							var obj = response.data;

							if (obj.code === 200) {
								client.sendText(number, NUMERO_ADICIONADO);
								getMapLeaderElectrician();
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
					}
				}
			}
			else {
				switch (true) {
					case body == '@ajuda':
						this.help(client, number);
						break;
					case body == '@ping':
						client.sendText(number, SISTEMA_OPERANDO);
						break;
					case body.toUpperCase().startsWith('@NS '):
						if (region != 'Indica' && region != 'Elcca') {
							var ns = getArg(body);
							scopeInst[number] = ns;

							setActualScope(this.instance, scopeInst, scopeContact);

							var replyMsg = SALVAR_ARQUIVOS_NS + ns;
							client.sendText(number, replyMsg);

							log(region, leader, prettyNumber, 'ns', ns);
							console.log(this.instance, "@ns", ns);
						}
						break;
					case body.toUpperCase().startsWith('@INST ') || body.toUpperCase().startsWith('@MED '):
						var inst = getArg(body);
						console.log(this.instance, inst);

						var command = body.toLowerCase();
						command = command.split('@')[1];
						command = command.split(" ")[0];

						log(region, leader, prettyNumber, command, inst);

						console.log(this.instance, command, inst);

						if (body.toUpperCase().startsWith('@INST '))
							var url = 'http://localhost:' + this.searchPort + '/inst';
						if (body.toUpperCase().startsWith('@MED '))
							var url = 'http://localhost:' + this.searchPort + '/med';

						this.getSap(client, number, url, inst);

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

						var replyMsg = "Você quer vincular este número a qual regional?\n";
						var regions = Object.keys(mapLeaderElectrician);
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

	static async sendInstInfo(client, number, obj, coord = false) {
		var keys = Object.keys(obj);
		var size = keys.length;

		var estimado = obj["Estimado"] ? CONSUMO_ESTIMADO : "";

		client.sendText(number, "*Instalação:* " + obj["Instalacao"] + "\n*Parceiro de Negócio:* " + obj["ParceiroNegocio"] + "\n*Medidor:* " + obj["Medidor"] + "\n*Unidade de Leitura:* " + obj["UnidadeLeitura"] + "\n*Classe:* " + obj["Classe"] + "\n*Endereço:* " + obj["Endereco"] + ", " + obj["Bairro"] + ", " + obj["Municipio"]
			+ "\n*Status:* " + obj["StatusInstalacao"] + "\n*Estoque Cortados:* " + obj["EstoqueCortados"] + "\n*Notas Em Aberto?* " + obj["NotasEmAberto"] + "\n*" + keys[12] + ":* " + obj[keys[12]] + " kWh\n*" + keys[13] + ":* " + obj[keys[13]] +
			" kWh\n*" + keys[14] + ":* " + obj[keys[14]] + " kWh" + estimado);

		if (coord) {
			const geoLocalizacao = coord.replace(/,/g, '.').replace(/[0-9](-)/g, ',-');

			var lat = Number(geoLocalizacao.split(',')[0]);
			var long = Number(geoLocalizacao.split(',')[1]);

			client.sendLocation(number, lat, long, lat + "," + long);
		}
	}

	static async getNear(client, number, url, lat, lng) {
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

	static async getSap(client, number, url, inst) {
		axios.post(url, { q: inst }).then(response => {
			var obj = response.data;

			if (Object.keys(obj).length != 0) {
				this.sendInstInfo(client, number, obj, obj['Geolocalizacao']);
			}
			else {
				var replyMsg = CLIENTE_NAO_ENCONTRADO;
				client.sendText(number, replyMsg);
			}
		});
	}

	static async getViz(client, number, url, med) {
		axios.post(url, { q: med }).then(response => {
			var obj = response.data;

			var replyMsg = "*Buscando os medidores vizinhos anteriores e posteriores ao medidor informado:*\n";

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

	static async saveImage(client, message, filename, wa) {
		var directory = process.cwd();
		const preCompute = cp.fork(directory + '/src/helpers/decryptMedia.js');
		var mimetype = message.mimetype;

		preCompute.send(message);

		preCompute.on('message', (mediaData) => {
			const compute = cp.fork(directory + '/src/helpers/saveImage.js');
	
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

	static async image(client, message, wa) {
		if (message.mimetype) {
			var number = message.chatId.split('@')[0];
			var leader = this.getLeader(number).leader;
			var region = this.getLeader(number).region;
			var actualScope = scopeInst[message.from] ? scopeInst[message.from] : "default";
			var directorySender = `/home/tomas/rendoc/src/cdn/img/${region}/${leader}/${number}/${actualScope}`;

			if (!fs.existsSync(directorySender)) {
				try {
					fs.mkdir(directorySender, { recursive: true }, err => { });
				}
				catch (e) {
					console.log(this.instance, "deu erro", e);
				}
			}

			const filename = `${directorySender}/${makeid(10)}.${mime.extension(
				message.mimetype
			)}`;

			this.saveImage(client, message, filename, wa);
		}

		return true;
	}

	static async help(client, number) {
		const msg = `ℹ *Comandos Disponíveis* ℹ
*@ping* Testa se o sistema está funcionando.
*@ns nota-de-serviço* Informa de qual Nota de Serviço são as fotos a serem enviadas em seguida.
*@inst instalação* Envia as informações da instalação informada.
*@med medidor* Envia as informações da instalação onde o medidor informado está instalado.`;
		return await client.sendText(number, msg);
	}
}

module.exports = EnergyLink;
