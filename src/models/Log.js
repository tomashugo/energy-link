// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

const LOG_ARCHIVE = '/home/tomas/log/commands.txt';
const fs = require('fs');

class Log {
    constructor (instance, leader, number) {
        this.instance = instance;
        this.leader = leader;
        this.number = number;

        console.log(`[Energy Link ${this.instance}] Created a Log object`);
    }

    save (command, argument) {
        var data = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
        
        var text = `${data}\t${this.instance}\t${this.leader}\t${this.number}\t${command}\t${argument}\n`;
    
        fs.appendFile(LOG_ARCHIVE, text, function (err) {
            if (err) throw err;
        });
    }
}

module.exports = Log;