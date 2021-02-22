// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

// global modules
const cp 		= require('child_process');
const path 		= require('path');
const fs 		= require('fs');
const mime 		= require('mime');

// local modules
const Constants     = require('../helpers/constants');
const { makeid } 	= require('../helpers');
//const { constants } = require('buffer');


class MediaService {
    constructor (escopo) {
        this.escopo = escopo;
    }

    async saveImage(client, message, filename) {
        const helpersDirectory = path.join(__dirname,'../helpers');
        const preCompute = cp.fork(path.join(helpersDirectory,'decryptMedia.js'));
        var mimetype = message.mimetype;
    
        preCompute.send(message);
    
        preCompute.on(Constants.MESSAGE, (mediaData) => {
            const compute = cp.fork(path.join(helpersDirectory,'saveImage.js'));
    
            compute.send({filename, mediaData, mimetype});
    
            compute.on(Constants.MESSAGE, (response) => {
                var obj = response;
    
                if (obj.code === 200) {
                    client.reply(message.from, obj.msg, message.id);												
                }					
                compute.kill(Constants.SIGKILL);
            });
    
            preCompute.kill(Constants.SIGKILL);
        });
    
        return true;
    }
    
    async image(client, message, leaderRegion) {
        if (message.mimetype) {
            var number = message.chatId.split('@')[0];
            var { leader, region } = leaderRegion;

            var actualScope = this.escopo.scopeInst[message.from] ? this.escopo.scopeInst[message.from] : Constants.DEFAULT;
            
            var directorySender = path.join(Constants.DIRETORIO_MEDIA,region,leader,number,actualScope);
    
            if (!fs.existsSync(directorySender)) {
                try {
                    fs.mkdir(directorySender, { recursive: true }, err => { });
                }
                catch (e) {
                    console.log(e);
                }
            }
    
            const filename = path.join(directorySender,`${makeid(10)}.${mime.extension(message.mimetype)}`);
            this.saveImage(client, message, filename);
        }
        return true;
    }	
}

module.exports = MediaService;