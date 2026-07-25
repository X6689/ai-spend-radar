module.exports = {
  ci: {
    collect: {
      startServerCommand: "npm run dev -- --hostname 127.0.0.1 --port 3101",
      startServerReadyPattern: "Ready",
      startServerReadyTimeout: 120_000,
      url: [
        "http://127.0.0.1:3101/",
        "http://127.0.0.1:3101/calculator",
        "http://127.0.0.1:3101/audit",
      ],
      numberOfRuns: 1,
      settings: {
        chromeFlags: "--headless=new --no-sandbox",
      },
    },
    upload: {
      target: "filesystem",
      outputDir: "outputs/lighthouse",
    },
  },
};
