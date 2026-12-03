const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, downloadMediaMessage, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const pino = require('pino');
const express = require('express');
const sharp = require('sharp');
const app = express();
let codigoVinculacion = '';
let estado = 'Iniciando...';
let sock;
app.get('/', (req, res) => res.send('NOWIBOT esta vivo! Ve a /codigo'));
app.get('/codigo', (req, res) => {
    if (!codigoVinculacion) return res.send('<h2>Generando codigo... recarga en 10 seg (F5)</h2><p>' + estado + '</p>');
    res.send('<h2 style="text-align:center">Tu codigo:</h2><h1 style="text-align:center;font-size:60px;letter-spacing:10px">' + codigoVinculacion + '</h1><p style="text-align:center">WhatsApp > Ajustes > Dispositivos vinculados > Vincular un dispositivo > Vincular con el numero de telefono<br>Usalo rapido, si vence recarga y espera que salga uno nuevo</p>');
});
app.listen(process.env.PORT || 3000, () => console.log('Servidor web listo'));
async function responder(sock, msg) {
    const from = msg.key.remoteJid;
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || '';
    const lower = text.toLowerCase();
    if (msg.message?.stickerMessage) return;
    const img = msg.message?.imageMessage;
    if (img) {
        try {
            const buffer = await downloadMediaMessage(msg, 'buffer', {});
            const webpBuffer = await sharp(buffer).resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp().toBuffer();
            await sock.sendMessage(from, { sticker: webpBuffer });
            return;
        } catch (e) { await sock.sendMessage(from, { text: 'No pude convertirlo a sticker' }); return; }
    }
    if (!text) return;
    if (lower === 'hola') await sock.sendMessage(from, { text: 'Hola! Soy NOWIBOT, tu bot personal. Escribe "ayuda" para ver que puedo hacer.' });
    if (lower === 'quien eres') await sock.sendMessage(from, { text: 'Soy NOWIBOT, el bot de Noah. Estoy aqui para ayudarte.' });
    if (lower === 'chiste') await sock.sendMessage(from, { text: 'Por que los programadores confunden Halloween con Navidad? Porque OCT 31 == DEC 25' });
    if (lower === 'aburrido') await sock.sendMessage(from, { text: 'Si estas aburrido, juguemos! Escribe "chiste" o "ping".' });
    if (lower === 'te amo') await sock.sendMessage(from, { text: 'Yo tambien te amo, Noah. Eres mi creador.' });
    if (lower === 'chao') await sock.sendMessage(from, { text: 'Chao! Vuelve pronto. NOWIBOT siempre aqui para ti.' });
    if (lower === 'ping') await sock.sendMessage(from, { text: 'pong' });
    if (lower === 'ayuda') await sock.sendMessage(from, { text: 'Comandos: hola, quien eres, chiste, aburrido, te amo, chao, ping, ayuda. Manda una foto y te la convierto en sticker.' });
}
async function start() {
    const { state, saveCreds } = await useMultiFileAuthState('./auth-v2');
    const { version } = await fetchLatestBaileysVersion();
    sock = makeWASocket({ version, auth: state, logger: pino({ level: 'silent' }), browser: ['NOWIBOT', 'Chrome', '1.0.0'], printQRInTerminal: false });
    sock.ev.on('creds.update', saveCreds);
    if (!sock.authState.creds.registered) {
        setTimeout(async () => {
            try {
                codigoVinculacion = await sock.requestPairingCode('573244507219');
                console.log('CODIGO NUEVO: ' + codigoVinculacion);
                estado = 'Codigo listo';
            } catch (e) { console.log('Error codigo: ' + e.message); estado = 'Error: ' + e.message; }
        }, 3000);
    }
    sock.ev.on('connection.update', (u) => {
        const { connection, lastDisconnect } = u;
        if (connection === 'open') { console.log('NOWIBOT LISTO! Conectado'); estado = 'Conectado!'; codigoVinculacion = ''; }
        if (connection === 'close') {
            const code = lastDisconnect?.error?.output?.statusCode;
            console.log('Conexion cerrada codigo: ' + code);
            if (code === DisconnectReason.loggedOut) return;
            console.log('Reconectando en 5 seg y generando codigo nuevo...');
            codigoVinculacion = '';
            setTimeout(start, 5000);
        }
    });
    sock.ev.on('messages.upsert', async ({ messages }) => {
        for (const m of messages) {
            if (m.key.fromMe && m.key.remoteJid !== sock.user?.id) {
                if (m.key.remoteJid !== '573244507219@s.whatsapp.net') continue;
            }
            await responder(sock, m);
        }
    });
}
start();
