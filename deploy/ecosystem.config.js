// PM2 process definition for running the Next.js production server on the
// Hostinger KVM 2 VPS. See docs/DEPLOYMENT.md step 8.
//
// `npm run start` is `next start`, which serves the `.next` build produced
// by `npm run build` — this does not rebuild the app itself.
module.exports = {
  apps: [
    {
      name: 'autocluster',
      cwd: __dirname + '/..',
      script: 'npm',
      args: 'start',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      // KVM 2 has 2 vCPUs; cluster mode lets Node use both for request
      // handling instead of leaving one idle.
      instances: 2,
      exec_mode: 'cluster',
      max_memory_restart: '768M',
    },
  ],
}
