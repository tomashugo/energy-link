# energy-link
Chat bot das equipes comerciais da Light

# Criando uma nova imagem docker do Energy Link

`sudo docker build -t energy-link .`

# Fazendo deploy da aplicação

`sudo docker run -d --network=host -v /home/tomas/log:/home/tomas/log -v $(pwd)/config:/usr/src/app/config -v $(pwd)/session.data.json:/usr/src/app/session.data.json energy-link`

Este comando deve ser executado no diretório onde reside o arquivo session.data.json e onde está o diretório config com o arquivo default.json.

## Coding Style Guide

- Toda interpolação de strings deve ser feita com string literals `backticks`.
- Toda declaração de string deve ser feita nos arquivos helpers ou config/default.json.

