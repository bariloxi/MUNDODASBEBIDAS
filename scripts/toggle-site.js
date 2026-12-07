const fs = require('fs');
const https = require('https');
const path = require('path');

const action = process.argv[2]; // 'off' ou 'on'

if (!action || (action !== 'off' && action !== 'on')) {
  console.log('Uso: node scripts/toggle-site.js [off|on]');
  process.exit(1);
}

const configPath = path.join(process.env.USERPROFILE, '.config', 'configstore', 'firebase-tools.json');
if (!fs.existsSync(configPath)) {
  console.error('Configuração do Firebase não encontrada em:', configPath);
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const token = config.tokens?.access_token;

if (!token) {
  console.error('Token de autenticação do Firebase não encontrado. Execute "firebase login".');
  process.exit(1);
}

const ingressMode = action === 'off' ? 'INGRESS_TRAFFIC_INTERNAL_ONLY' : 'INGRESS_TRAFFIC_ALL';
const postData = JSON.stringify({ ingress: ingressMode });

console.log(`\nAlterando status do site para: ${action.toUpperCase()} (${ingressMode})...`);

const req = https.request('https://run.googleapis.com/v2/projects/mundodasbebidas2026/locations/us-east4/services/mundo?updateMask=ingress', {
  method: 'PATCH',
  headers: {
    'Authorization': 'Bearer ' + token,
    'x-goog-user-project': 'mundodasbebidas2026',
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
}, res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      if (action === 'off') {
        console.log('\n[SUCESSO] O site foi colocado OFFLINE!');
        console.log('O acesso em https://mundo--mundodasbebidas2026.us-east4.hosted.app agora está bloqueado.\n');
      } else {
        console.log('\n[SUCESSO] O site foi REATIVADO!');
        console.log('O acesso em https://mundo--mundodasbebidas2026.us-east4.hosted.app voltará a responder normalmente em instantes.\n');
      }
    } else {
      console.error(`Erro (${res.statusCode}):`, data);
    }
  });
});

req.on('error', err => {
  console.error('Erro na requisição:', err.message);
});

req.write(postData);
req.end();
