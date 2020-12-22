// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const ESTIMADO = "\n*_ATENÇÃO_! Esta instalação faturou por estimativa no último mês*\n";

class Cliente {
     constructor (obj) { 
        var keys = Object.keys(obj);
        
        this.geo = obj["Geolocalizacao"] ? obj["Geolocalizacao"] : false;
        
        this.instalacao = obj["Instalacao"];
        this.parceiroDeNegocio = obj["ParceiroNegocio"];
        this.medidor = obj["Medidor"];
        this.unidadeDeLeitura = obj["UnidadeLeitura"];
        this.classe = obj["Classe"];
        this.endereco = [obj["Endereco"], obj["Bairro"], obj["Municipio"]].join(', ');
        this.status = obj["StatusInstalacao"];
        this.estoqueDeCortados = obj["EstoqueCortados"];
        this.notasEmAberto = obj["NotasEmAberto"];

        this.labelMes1 = keys[12];
        this.labelMes2 = keys[13];
        this.labelMes3 = keys[14];

        this.consumoMes1 = obj[this.labelMes1];
        this.consumoMes2 = obj[this.labelMes2];
        this.consumoMes3 = obj[this.labelMes3];        

        if (obj['Cobranca']) {
            var quantidadeFaturas = obj["Cobranca"]["QuantidadeFaturas"];
            var negativado = obj["Cobranca"]["Negativado"];
            var debitoTotal = obj["Cobranca"]["Montante"];
            var debitoRen = obj["Cobranca"]["DebitoRen"];
            var parcelamento = obj["Cobranca"]["Parcelamento"];
            var dataUltimoPag = obj["Cobranca"]["DataUltimoPag"];

            this.cobranca = `*Débito Total:* ${debitoTotal}\n` +
            `*Quantidade de Faturas:* ${quantidadeFaturas}\n` + 
            `*Cliente Negativado?* ${negativado}\n` + 
            `*Tem Faturas De REN?* ${debitoRen}\n` + 
            `*Esta Dívida Está Parcelada?* ${parcelamento}\n`+
            `*Data do Último Pagamento:* ${dataUltimoPag}`;
        }
        else {
            this.cobranca = "";
        }

        if (obj['Estimado']) {
            this.estimado = `${ESTIMADO} (*${obj['Estimado']}*)\n`;
        }
        else {
            this.estimado = '';
        }
    }

    toString () {
        return `*Instalação:* ${this.instalacao}\n` +
        `*Parceiro de Negócio:* ${this.parceiroDeNegocio}\n`+
        `*Medidor:* ${this.medidor}\n` +
        `*Unidade de Leitura:* ${this.unidadeDeLeitura}\n` +
        `*Classe:* ${this.classe}\n` +
        `*Endereço:* ${this.endereco}\n` +
        `*Status:* ${this.status}\n` +
        `*Estoque de Cortados?* ${this.estoqueDeCortados}\n` +
        `*Notas Em Aberto?* ${this.estoqueDeCortados}\n` +
        `*${this.labelMes1}*: ${this.consumoMes1} kWh\n` +
        `*${this.labelMes2}*: ${this.consumoMes2} kWh\n` +
        `*${this.labelMes3}*: ${this.consumoMes3} kWh\n` +
        `${this.estimado}\n` +
        `${this.cobranca}`;
    }

    getEndereco() {
        return this.endereco;
    }

    get lat () {
        return Number(this.geo.split(',')[0]);
    }

    get lng () {
        return Number(this.geo.split(',')[1]);
    }
}

module.exports = Cliente;