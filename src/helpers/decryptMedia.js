const wa = require('@open-wa/wa-automate');

process.on('message', (message) => {
    wa.decryptMedia(message).then((response) => {
        process.send(response);
    });
})