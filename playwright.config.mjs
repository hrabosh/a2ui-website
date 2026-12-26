export default {
  testMatch: "**/site.spec.mjs",
  workers: 1,
  webServer: {
    command: "python3 -m http.server 8917 --bind 127.0.0.1 --directory dist",
    port: 8917,
  },
  use: {
    baseURL: "http://127.0.0.1:8917",
    launchOptions: process.env.CHROME_BIN
      ? { executablePath: process.env.CHROME_BIN, args: ["--no-sandbox"] }
      : {},
  },
};
