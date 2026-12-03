const { Client, LocalAuth } = require('whatsapp-web.js');
const puppeteer = require('puppeteer');
const express = require('express');
const app = express();
let ultimoQR = '';
app.get('/', (req, res) => res.send('NOWIBOT esta vivo! Ve a /qr para ver tu QR'));
app.get('/qr', (req, res) => {
    if (!ultimoQR) return res.send('<h2>Todavia no hay QR, espera 20 segundos y recarga (F5)</h2>');
    const urlQR = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(ultimoQR);
    res.send('<h2 style="text-align:center">Escanea este QR con WhatsApp</h2><div style="text-align:center"><img src="' + urlQR + '" width="300"><p>Recarga si ya vencio</p></div>');
});
app.get('/codigo', (req, res) => res.redirect('/qr'));
app.listen(process.env.PORT || 3000, () => console.log('Servidor web listo'));
console.log('Chrome en:', puppeteer.executablePath());
const client = new Client({
    authStrategy: new LocalAuth({ clientId: 'nowibot-qr' }),
    puppeteer: {
        headless: true,
        executablePath: puppeteer.executablePath(),
        args: ['--no-sandbox','--disable-setuid-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote','--single-process']
    }
});
client.on('qr', (qr) => {
    console.log('QR GENERADO');
    ultimoQR = qr;
});
client.on('ready', () => { console.log('NOWIBOT LISTO! Conectado'); });
client.on('authenticated', () => { console.log('AUTENTICADO!'); });
async function responder(msg) {
    if (msg.body.startsWith('Hola! Soy') || msg.body.startsWith('Soy NOWIBOT') || msg.body.startsWith('Por que los programadores') || msg.body.startsWith('Comandos:')) return;
    if (msg.type === 'sticker') return;
    if (msg.hasMedia) {
        try {
            const media = await msg.downloadMedia();
            if (media.mimetype.startsWith('image/')) {
                await client.sendMessage(msg.from, media, { sendMediaAsSticker: true, stickerAuthor: 'NOWIBOT', stickerName: 'By Noah' });
                return;
            }
            if (media.mimetype.startsWith('video/')) {
                await client.sendMessage(msg.from, media, { sendMediaAsSticker: true, stickerAuthor: 'NOWIBOT', stickerName: 'By Noah' });
                return;
            }
        } catch (e) { console.log('Error sticker: ' + e.message); msg.reply('No pude convertirlo a sticker, intenta con un video cortico de menos de 10 segundos'); return; }
    }
    const text = msg.body.toLowerCase();
    if (text === 'hola') msg.reply('Hola! Soy NOWIBOT, tu bot personal. Escribe "ayuda" para ver que puedo hacer.');
    if (text === 'quien eres') msg.reply('Soy NOWIBOT, el bot de Noah. Estoy aqui para ayudarte.');
    if (text === 'chiste') msg.reply('Por que los programadores confunden Halloween con Navidad? Porque OCT 31 == DEC 25');
    if (text === 'aburrido') msg.reply('Si estas aburrido, juguemos! Escribe "chiste" o "ping".');
    if (text === 'te amo') msg.reply('Yo tambien te amo, Noah. Eres mi creador.');
    if (text === 'chao') msg.reply('Chao! Vuelve pronto. NOWIBOT siempre aqui para ti.');
    if (text === 'ping') msg.reply('pong');
    if (text === 'ayuda') msg.reply('Comandos: hola, quien eres, chiste, aburrido, te amo, chao, ping, ayuda. Manda una foto o video y te lo convierto en sticker.');
}
client.on('message', responder);
client.on('message_create', responder);
client.initialize();
