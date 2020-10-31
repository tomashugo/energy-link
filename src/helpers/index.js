fs = require('fs');

const LOG_ARCHIVE = "/home/tomas/log/commands.txt";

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
    unBufferIt
};
