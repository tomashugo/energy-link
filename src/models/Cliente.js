const ESTIMADO = "\n*_ATENÇÃO_! Esta instalação faturou por estimativa no último mês*\n";

class Cliente {
     constructor (obj) { 
        var keys = Object.keys(obj);

        this.estimado = obj["Estimado"] ? ESTIMADO : "";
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
        `${this.estimado}`;
    }   
}

module.exports = Cliente;