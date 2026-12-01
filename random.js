const fs = require('fs');

const ips = ['192.168.1.15', '192.168.1.42', '192.168.1.1', '10.0.0.8', '192.168.1.19', '192.168.1.55', '10.0.0.2', '192.168.1.104', '192.168.1.5', '10.0.0.12', '192.168.1.73', '192.168.1.201', '192.168.1.12', '192.168.1.8', '192.168.1.99'];
const methods = ['GET', 'POST', 'PUT', 'DELETE'];
const paths = ['/index.html', '/assets/main.css', '/assets/logo.png', '/api/session', '/blog', '/dashboard', '/settings/security', '/internal/metrics', '/search?q=test', '/pricing', '/docs', '/healthz', '/wp-login.php', '/login', '/logout', '/api/v1/webhook', '/about', '/careers', '/downloads/file.msi', '/favicon.ico', '/cart', '/checkout', '/admin/users'];
const statuses = [200, 201, 204, 302, 402, 404, 500];

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(start, end) {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  const day = String(date.getDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${day}/${month}/${year}:${hours}:${minutes}:${seconds} +0000`;
}

const writeStream = fs.createWriteStream('big.log');
const totalLines = 1000000;
let i = 0;

function writeBatch() {
  let ok = true;
  while (i < totalLines && ok) {
    i++;
    const ip = randomChoice(ips);
    const dateStr = randomDate(new Date(2026, 10, 1), new Date());
    const method = randomChoice(methods);
    const path = randomChoice(paths);
    const status = randomChoice(statuses);
    const bytes = randomInt(50, 100000);
    const line = `${ip} - - [${dateStr}] "${method} ${path} HTTP/1.1" ${status} ${bytes}\n`;
    
    if (i === totalLines) {
      writeStream.write(line);
      writeStream.end();
    } else {
      ok = writeStream.write(line);
    }
  }
  if (i < totalLines) {
    writeStream.once('drain', writeBatch);
  }
}

writeBatch();