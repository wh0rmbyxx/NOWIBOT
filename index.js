const { Client, LocalAuth } = require('whatsapp-web.js');
const puppeteer = require('puppeteer');
const express = require('express');
const app = express();
let codigoVinculacion = '';
let estado = 'Iniciando...';
app.get('/', (req, res) => res.send('NOWIBOT esta vivo! Ve a /codigo'));
app.get('/codigo', (req, res) => {
    if (!codigoVinculacion) return res.send('<h2>Esperando codigo... recarga en 20 segundos (F5)</h2><p>' + estado + '</p>');
    res.send('<h2 style="text-align:center">Tu codigo para vincular:</h2><h1 style="text-align:center;font-size:60px;letter-spacing:10px">' + codigoVinculacion + '</h1><p style="text-align:center">En WhatsApp: Ajustes > Dispositivos vinculados > Vincular un dispositivo > Vincular con el numero de telefono<br>Escribe este codigo ahi. Recarga si vence.</p>');
});
app.listen(process.env.PORT || 3000, () => console.log('Servidor web listo'));
console.log('Chrome en:', puppeteer.executablePath());
const client = new Client({
    authStrategy: new LocalAuth({ clientId: 'nowibot-codigo' }),
    webVersionCache: { type: 'remote', remotePath: 'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.3000.1017057930-alpha.html' },
    puppeteer: {
        headless: true,
        executablePath: puppeteer.executablePath(),
        args: ['--no-sandbox','--disable-setuid-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote','--single-process']
    }
});
client.on('ready', () => { console.log('NOWIBOT LISTO! Conectado'); estado = 'Conectado!'; });
client.on('authenticated', () => { console.log('AUTENTICADO!'); estado = 'Autenticado!'; });
client.on('auth_failure', (m) => { console.log('Fallo auth: ' + m); estado = 'Fallo: ' + m; });
async function pedirCodigo() {
    try {
        estado = 'Pidiendo codigo...';
        const code = await client.requestPairingCode('573244507219');
        codigoVinculacion = code;
        console.log('CODIGO: ' + code);
        estado = 'Codigo listo';
    } catch (e) { console.log('Error codigo: ' + e.message); estado = 'Error: ' + e.message; }
}
async function responder(msg) {
    if (msg.body.startsWith('Hola! Soy') || msg.body.startsWith('Soy NOWIBOT') || msg.body.startsWith('Por que los programadores') || msg.body.startsWith('Comandos:')) return;
    if (msg.type === 'sticker') return;
    if (msg.hasMedia) {
        try {
            const media = await msg.downloadMedia();
            if (media.mimetype.startsWith('image/') || media.mimetype.startsWith('video/')) {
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
setTimeout(pedirCodigo, 15000);
setInterval(() => { if (estado === 'Codigo listo' || !codigoVinculacion) pedirCodigo(); }, 60000);
