// PM2 process file for the AutoCluster website (Hostinger VPS).
//
// deploy/deploy.sh copies this file to ~/autocluster-site/shared/ on the
// server on every deploy, so it does not need to be committed to be used.
//
// - cwd is the `current` symlink, so `pm2 reload` after a deploy (or a
//   rollback) starts the release the symlink points to now.
// - Cluster mode with ONE instance: `pm2 reload` starts the new process,
//   waits for it to listen, then stops the old one, so updates have no gap.
// - Next listens on 127.0.0.1:3001 only; nginx (autoclusterpune.org) is the only thing the internet sees.
// - Secrets are NOT here. Next reads them itself from `.env.production` in
//   the release folder, which is a symlink to ~/autocluster-site/shared/.env.production.
const path = require('path')
const os = require('os')

const APP_DIR = path.join(os.homedir(), 'autocluster-site', 'current')

module.exports = {
  apps: [
    {
      name: 'autocluster-site',
      cwd: APP_DIR,
      script: path.join(APP_DIR, 'node_modules', 'next', 'dist', 'bin', 'next'),
      args: 'start --hostname 127.0.0.1 --port 3001',
      exec_mode: 'cluster',
      instances: 1,
      env: {
        NODE_ENV: 'production',
        PORT: '3001',
      },
      max_memory_restart: '1G',
      listen_timeout: 15000,
      kill_timeout: 8000,
      time: true,
    },
  ],
}
