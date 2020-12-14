// Copyright (C) 2020 - Tomás Hugo Almeida - Todos os direitos reservados

fs = require('fs');

process.on('message', (body) => {
    const filename = body.filename;
    const mediaData = body.mediaData.data;
    const mimetype = body.mimetype;
    
    fs.writeFile(filename, Buffer.from(mediaData), function (err) {
        if (err) {
            process.send({code: 505, msg: err });
        }
    
        var msg = "Arquivo salvo com sucesso!";
    
        if (mimetype.split('/')[0] == 'image') msg = "Imagem salva com sucesso!";
        if (mimetype.split('/')[0] == 'video') msg = "Vídeo salvo com sucesso!";
        if (mimetype === 'application/pdf') msg = "PDF salvo com sucesso!";
    
        process.send({code: 200, msg});
    });
});
