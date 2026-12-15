import { networkInterfaces } from 'node:os';
import { preview } from 'vite';

const addresses = Object.values(networkInterfaces()).flat();
const wifi = addresses.find(entry => entry.address.startsWith('192.168.'));
if (!wifi) throw new Error('Connecte le PC au Wi-Fi 192.168 puis relance le jeu.');

const server = await preview({ preview: { host: wifi.address, port: 5188 } });
const url = 'http://' + wifi.address + ':' + server.httpServer.address().port + '/';
try {
  const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!response.ok || !(await response.text()).includes('TangRun')) {
    throw new Error('La page TangRun est indisponible.');
  }
  console.log('\nTangRun repond sur le PC. Sur le meme Wi-Fi, ouvre ' + url);
  console.log('Garde cette fenetre ouverte. Ctrl+C pour arreter.');
} catch (error) {
  server.httpServer.close();
  throw error;
}
