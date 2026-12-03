const { Client, LocalAuth } = require('whatsapp-web.js');
const puppeteer = require('puppeteer');
const express = require('express');
const app = express();
app.get('/', (req, res) => res.send('NOWIBOT esta vivo!'));
app.listen(process.env.PORT || 3000, () => console.log('Servidor web listo'));
console.log('Chrome en:', puppeteer.executablePath());
const client = new Client({
    authStrategy: new LocalAuth({ clientId: 'nowibot-v2' }),
    puppeteer: {
        headless: true,
        executablePath: puppeteer.executablePath(),
        args: ['--no-sandbox','--disable-setuid-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote','--single-process']
    }
});
let codigoPedido = false;
client.on('qr', async (qr) => {
    console.log('Generando codigo de vinculacion...');
    if (!codigoPedido) {
        codigoPedido = true;
        try {
            const codigo = await client.requestPairingCode('573244507219');
            console.log('TU CODIGO ES: ' + codigo);
            console.log('TU CODIGO ES: ' + codigo);
            console.log('TU CODIGO ES: ' + codigo);
        } catch (e) {
            console.log('Error pidiendo codigo: ' + e.message);
            codigoPedido = false;
        }
    }
});
client.on('ready', () => { console.log('NOWIBOT LISTO! Conectado'); });
client.on('authenticated', () => { console.log('AUTENTICADO!'); });
client.on('message', async msg => {
    const text = msg.body.toLowerCase();
    if (text === 'hola') msg.reply('Hola! Soy NOWIBOT, tu bot personal. Escribe "ayuda" para ver que puedo hacer.');
    if (text === 'quien eres') msg.reply('Soy NOWIBOT, el bot de Noah. Estoy aqui para ayudarte.');
    if (text === 'chiste') msg.reply('Por que los programadores confunden Halloween con Navidad? Porque OCT 31 == DEC 25');
    if (text === 'aburrido') msg.reply('Si estas aburrido, juguemos! Escribe "chiste" o "ping".');
    if (text === 'te amo') msg.reply('Yo tambien te amo, Noah. Eres mi creador.');
    if (text === 'chao') msg.reply('Chao! Vuelve pronto. NOWIBOT siempre aqui para ti.');
    if (text === 'ping') msg.reply('pong');
    if (text === 'ayuda') msg.reply('Comandos: hola, quien eres, chiste, aburrido, te amo, chao, ping, ayuda');
});
client.initialize();
