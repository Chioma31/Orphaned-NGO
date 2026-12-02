// PM2 process file for a VPS deploy (see DEPLOY.md).
module.exports = {
  apps: [
    {
      name: "lwb",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000",
      instances: 1,
      env: { NODE_ENV: "production" },
      max_memory_restart: "800M",
    },
  ],
};
