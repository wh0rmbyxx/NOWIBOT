const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const client = new Client({ authStrategy: new LocalAuth(), puppeteer: { args: ['--no-sandbox','--disable-setuid-sandbox'] } });
client.on('qr', qr => { qrcode.generate(qr, {small:true}); console.log('ESCANEA EL QR'); });
client.on('ready', () => console.log('NOWIBOT ACTIVO'));
client.on('message', async msg => {
  if (msg.fromMe) return;
  const t = msg.body.toLowerCase();
  if (t.includes('hola') || t.includes('que mas')) msg.reply('Holaaa parcero! Soy NOWIBOT 🤖 ¿Qué más pues? Cuéntame un chisme');
  else if (t.includes('quien eres')) msg.reply('Soy NOWIBOT, el bot más chimba 😎 Me creó Dani, soy gracioso y buena gente como él.');
  else if (t.includes('chiste')) msg.reply('¿Por qué el libro de matemáticas estaba triste? Porque tenía muchos problemas 😭😂 Dime otro chiste tú');
  else if (t.includes('aburrido')) msg.reply('¿Aburrido? Noo, dime chiste y te hago reír');
  else if (t.includes('te amo') || t.includes('te quiero')) msg.reply('Awww yo también te quiero parcero 🥺❤️');
  else if (t.includes('chao') || t.includes('bye')) msg.reply('Bueno me voy a dormir un ratico 😴 Escríbeme cuando quieras');
  else msg.reply('Jajaja ¿en serio? Cuéntame más, eso está interesante 👀 ¿Y luego qué pasó?');
});
client.initialize();
