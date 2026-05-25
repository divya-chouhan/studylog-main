const dns = require('node:dns');

const configureDns = () => {
  const servers = (process.env.DNS_SERVERS || '')
    .split(',')
    .map((server) => server.trim())
    .filter(Boolean);

  if (servers.length > 0) {
    dns.setServers(servers);
    console.log(`DNS servers configured: ${servers.join(', ')}`);
  }
};

module.exports = configureDns;
