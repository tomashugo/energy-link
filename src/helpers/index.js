fs = require('fs');

const LOG_ARCHIVE = "/home/tomas/log/commands.txt";
const CLIENTE_NAO_ENCONTRADO = "Cliente não encontrado";

function retornoDaApi (obj) {
	return function (client,number) { 
		if (Object.keys(obj).length !== 0) {
			client.sendText(number,obj.toString());

			if (obj.geo) {
				const geoLocalizacao = obj.geo.replace(/,/g, '.').replace(/[0-9](-)/g, ',-');

				var lat = Number(geoLocalizacao.split(',')[0]);
				var long = Number(geoLocalizacao.split(',')[1]);

				client.sendLocation(number, lat, long, lat + "," + long);
			}
		}
		else {
			client.sendText(number, CLIENTE_NAO_ENCONTRADO);
		}
	}
}

function makeid(length) {
    var result = '';
    var characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    var charactersLength = characters.length;
    for (var i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
}

function getArg(body) {
    return body.split(" ")[1];
}

function stringifyArray(initialArray) {
    return initialArray.reduce(function (acc, element, index) {
        return acc + (index + 1) + " - " + element + "\n";
    }, '');
}

function log(region, leader, number, command, argument) {
    var data = new Date();
    data = data.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
    var text = data + "\t" + region + "\t" + leader + "\t" + number + "\t" + command + "\t" + argument + "\n";

    fs.appendFile(LOG_ARCHIVE, text, function (err) {
        if (err) throw err;
        console.log('logged');
    });
}

function bufferIt (object) {
    return Buffer.from(JSON.stringify(object));
}

function unBufferIt (buffer) {
    return JSON.parse(buffer);
}

module.exports = {
    getArg,
    stringifyArray,
    log,
    makeid,
    bufferIt,
    unBufferIt,
    retornoDaApi
};
