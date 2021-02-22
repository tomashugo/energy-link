// not in use
/*

liveLocationCallback (instance) {
    return function (currentLiveLocation) {			
        console.log(`${ENERGY_LINK(instance)} liveLocationCallback()\t${currentLiveLocation.id}\t${currentLiveLocation.lat}\t${currentLiveLocation.lng}`);						

        if (scopeLiveLocation[currentLiveLocation.id]) {
            scopeLiveLocation[currentLiveLocation.id] = false;

            var data = new Date().toLocaleString(config.get('system.language'), { timeZone: config.get('system.timeZone') });
            var telephoneNumber = currentLiveLocation.id.split('@')[0];

            var latlng	= `${data}\t${telephoneNumber}\t${currentLiveLocation.lat}\t${currentLiveLocation.lng}\n`;

            fs.appendFile('/home/tomas/log/latlng.txt', latlng, function (err) {
                if (err) throw err;
            });		

            scopeLastLiveLocation[currentLiveLocation.id] = new Date();
                            
            setTimeout(() => {
                scopeLiveLocation[currentLiveLocation.id] = true;
            }, minToMs(2));
        }
    }
}

function shareDuration () {
    console.log(`\t${ENERGY_LINK(this.instance)} Receiving a Live Location object from ${data.from}...`);

    if (!scopeLiveLocationPromise[data.from]) {
        scopeLiveLocation[data.from] = true;				
        setActualScope(this.instance, scopeInst, scopeContact, scopeLoc, scopeLiveLocation);

        scopeLiveLocationPromise[data.from] = client.onLiveLocation(data.from, this.liveLocationCallback(this.instance));						

        setInterval( 
            function(){ 
                client.forceUpdateLiveLocation(data.from);
            }, 
        minToMs(5));	
    } else {
        console.log(`\t\t${ENERGY_LINK(this.instance)} Need to restore Live Location of ${data.from}`);
        scopeLiveLocation[data.from] = false;
    }
}

var liveLocationNumbers = Object.keys(scopeLiveLocation);

liveLocationNumbers.forEach(number => {
    if (!scopeLiveLocationPromise[number]) {
        console.log(`\t${ENERGY_LINK(this.instance)} Restoring Live Location from ${number}`);
        scopeLiveLocationPromise[number] = client.onLiveLocation(number, this.liveLocationCallback(this.instance));						
        scopeLiveLocation[number] = true;
        setActualScope(this.instance, scopeInst, scopeContact, scopeLoc, scopeLiveLocation);
        
        var randomNumber = Math.random();
        randomNumber = randomNumber * 1000 * 60;
        randomNumber = Math.floor(randomNumber);

        setTimeout(
            function () {
                setInterval( 
                    function(){ 
                        client.forceUpdateLiveLocation(number) 
                    }, 
                minToMs(5))
            },
            randomNumber
        );
        
    }
});*/