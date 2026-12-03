const { Client, LocalAuth } = require('whatsapp-web.js');
const puppeteer = require('puppeteer');
const express = require('express');
const fs = require('fs');

try { fs.rmSync('./.wwebjs_auth', { recursive: true, force: true }); console.log('Sesion vieja borrada'); } catch(e) {}

const app = express();
app.get('/', (req, res) => res.send('NOWIBOT esta vivo!'));
app.listen(process.env.PORT || 3000, () => console.log('Servidor web listo'));
console.log('Chrome en:', puppeteer.executablePath());

const client = new Client({
    authStrategy: new LocalAuth(),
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
    if (text === 'hola') msg.reply('Hola! Soy NOWIBOT, tu bot personal.
