const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config({ path: '../.env' });

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api/evidence', require('./src/routes/evidence.js'));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

const os = require('os');
const getIPs = () => {
  const interfaces = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        ips.push(iface.address);
      }
    }
  }
  return ips;
};

app.listen(PORT, '0.0.0.0', () => {
  const ips = getIPs();
  console.log(`\n🚀 SOS Backend is ACTIVE and VISIBLE on your network!`);
  console.log(`-------------------------------------------------`);
  ips.forEach(ip => console.log(`👉 http://${ip}:${PORT}`));
  console.log(`-------------------------------------------------\n`);
  console.log(`If your phone cannot connect, ensure:`);
  console.log(`1. Both are on the SAME WiFi network.`);
  console.log(`2. Your firewall allows port ${PORT} (run: sudo ufw allow ${PORT}/tcp)`);
});
