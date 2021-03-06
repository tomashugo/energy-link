// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const axios = require('axios').default;

class PermissionService {
    mapLeaderElectrician = {};

    constructor (dbPort) {
        this.dbPort = dbPort;
        this.getMapLeaderElectrician();
    }

    getLeader(number) {
		var leader = null;
		var region = null;

		for (var [key, value] of Object.entries(this.mapLeaderElectrician)) {
			for (var [subKey, subValue] of Object.entries(value)) {
				if (subValue.includes(number)) {
					leader = subKey;
					region = key;
				}
			}
		}

		return { leader, region };
	}

    async getMapLeaderElectrician() {   
        var url = `http://localhost:${this.dbPort}/`;
           
        this.mapLeaderElectrician = {};

        axios.get(url, {
            'maxBodyLength': Infinity,
            'maxContentLength': Infinity,
        }).then(response => {
            var obj = response.data;
    
            obj.forEach((element) => {
                const region = element.region;
                const leader = element.leader;
                const number = element.number;
    
                if (!this.mapLeaderElectrician[region]) {
                    this.mapLeaderElectrician[region] = {};
                }
    
                if (!this.mapLeaderElectrician[region][leader])
                    this.mapLeaderElectrician[region][leader] = [];
    
                this.mapLeaderElectrician[region][leader].push(number);
            });
        });   
    }
}

module.exports = PermissionService;