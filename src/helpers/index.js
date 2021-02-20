// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

fs = require('fs');
const axios = require('axios').default;
const config = require('config');

const LOG_ARCHIVE = config.get('system.log_archive');
const CLIENTE_NAO_ENCONTRADO = "Cliente não encontrado";

function retornoDaApi (obj) {
	return function (client, number) { 
		if (Object.keys(obj).length !== 0) {
			client.sendText(number,obj.toString());

			if (obj.geo) {
				const geoLocalizacao = obj.geo.replace(/,/g, '.').replace(/[0-9](-)/g, ',-');

				var lat = Number(geoLocalizacao.split(',')[0]);
				var long = Number(geoLocalizacao.split(',')[1]);

				client.sendLocation(number, lat, long, lat + ',' + long);
			}
		}
		else {
			client.sendText(number, CLIENTE_NAO_ENCONTRADO);
		}
	}
}

function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
    var R = 6371; // Radius of the earth in km
    var dLat = deg2rad(lat2 - lat1);  // deg2rad below
    var dLon = deg2rad(lon2 - lon1);
    var a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2)
      ;
    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    var d = R * c; // Distance in km
    return d;
  }
  
function deg2rad(deg) {
    return deg * (Math.PI / 180)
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
    data = data.toLocaleString(config.get('system.language'), { timeZone: config.get('system.timeZone') });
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

function minToMs (min) {
    return Number(min)*60*1000;
}

async function getMapLeaderElectrician(dbPort) {
    var mapLeaderElectrician = {
	
    };

	var url = 'http://localhost:' + dbPort + '/';

	return axios.get(url, {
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
		});

        return mapLeaderElectrician;
	});   
}

module.exports = {
    getArg,
    stringifyArray,
    log,
    makeid,
    bufferIt,
    unBufferIt,
    retornoDaApi,
    getDistanceFromLatLonInKm,
    minToMs,
    getMapLeaderElectrician
};
