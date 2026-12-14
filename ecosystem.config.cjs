module.exports = {
  apps: [
    {
      name: "takmir-digital",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3006",
      cwd: __dirname,
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "1G",
      min_uptime: "10s",
      max_restarts: 10,
      kill_timeout: 5000,
      time: true,
      merge_logs: true,
      out_file: "./logs/pm2-out.log",
      error_file: "./logs/pm2-error.log",
      env: {
        NODE_ENV: "production",
        PORT: 3006,
      },
      env_production: {
        NODE_ENV: "production",
        PORT: 3006,
      },
    },
  ],
};
