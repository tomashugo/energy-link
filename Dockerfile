FROM node:current-stretch

RUN mkdir -p /usr/src/app

COPY . /usr/src/app


RUN wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | apt-key add - && echo 'deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main' | tee /etc/apt/sources.list.d/google-chrome.list 

RUN apt update

RUN apt install google-chrome-stable fonts-freefont-ttf libxss1 --no-install-recommends -y \
    && rm -rf /var/lib/apt/lists/*

RUN apt upgrade -y

#ENV PUPPETEER_SKIP_DOWNLOAD true

WORKDIR /usr/src/app

RUN npm i 
RUN node node_modules/puppeteer/install.js

#ENV NODE_ENV production
ENV IN_DOCKER true

ENV WA_USE_CHROME true
ENV WA_POPUP true
ENV WA_DISABLE_SPINS true

ENTRYPOINT [ "npm", "run", "start" ]
