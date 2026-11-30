import os from 'node:os';

export function getLocalIpv4Addresses(): string[] {
  const interfaces = os.networkInterfaces();
  const ips: string[] = [];

  for (const name of Object.keys(interfaces)) {
    const entries = interfaces[name];
    if (!entries) continue;

    for (const net of entries) {
      const isIPv4 =
        net.family === 'IPv4' || (net.family as unknown) === 4;
      if (isIPv4 && !net.internal) {
        ips.push(net.address);
      }
    }
  }

  return Array.from(new Set(ips));
}