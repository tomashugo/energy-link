class Zona {
  constructor(obj) {
    this.mes = obj.Mes;
    this.zona = obj.Zona;
    this.perdakWh = Math.round((obj.PerdakWh + Number.EPSILON) * 100) / 100;

    this.perdaPercent = Number(obj.PerdaPercent) * 100;
    this.perdaPercent =
      Math.round((this.perdaPercent + Number.EPSILON) * 100) / 100;
  }

  toString() {
    return `*Mês de apuração:* ${this.mes}\n*Zona:* ${this.zona}\n*Perda kWh:* ${this.perdakWh}\n*Perda %:* ${this.perdaPercent}\n`;
  }
}

module.exports = Zona;
