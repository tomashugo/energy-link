const Cliente = require('../models/Cliente');
const axios = require('axios').default;

class ClienteService {
    constructor (porta) {
        this.url = 'http://localhost:'+porta;
    }

    getApi(url, q) {
        return axios.post(url, { q }).then(response => {            
            var obj = response.data;

			if (Object.keys(obj).length != 0) {               
                return new Cliente(obj);
			}
			else {
                return {};
			}
		});
    }

    getClienteInst (inst) {
        var url = this.url + '/inst'

        return this.getApi(url, inst);
    }

    getClienteMed (med) {
        var url = this.url + '/med'

        return this.getApi(url, med);
    }
}

module.exports = ClienteService;