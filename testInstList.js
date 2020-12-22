const Cliente = require('./src/models/Cliente');
const {forkJoin} = require('rxjs');
const axios = require('axios');

var instalacoes = [ 412208405, 410905309, 412842165, 420600391, 420859561, 420859662, 420600380,
                    420859428, 413371188, 413648746, 413218972, 410127857, 421086166, 420856572];
                    //420856585, 420856554, 420856576, 400081671, 420009525, 420600379, 420856586 ];

forkJoin(
    instalacoes.map(inst => axios.post('http://localhost:7788/inst', {q: inst}))
).subscribe(
    volta => {
        console.log(volta);
    },
    error => console.log(error)
);