const fs = require("fs");
const path = require("path");

loadEnvFiles([".env", "sms.env"]);

const phone = process.argv[2];
const provider = (process.env.SMS_PROVIDER || "").toLowerCase();
const apiKey = process.env.SMS_API_KEY || "";

function loadEnvFiles(fileNames) {
  fileNames.forEach((fileName) => {
    const envPath = path.join(__dirname, "..", fileName);
    if (!fs.existsSync(envPath)) return;

    fs.readFileSync(envPath, "utf8").split(/\r?\n/).forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return;

      const separatorIndex = trimmed.indexOf("=");
      if (separatorIndex === -1) return;

      const key = trimmed.slice(0, separatorIndex).trim();
      const value = trimmed.slice(separatorIndex + 1).trim();
      if (key && process.env[key] === undefined) {
        process.env[key] = value;
      }
    });
  });
}

function isFakeKey(value) {
  return !value || value.includes("replace_with") || value.includes("your_real") || value.includes("paste_");
}

async function main() {
  if (provider !== "fast2sms") {
    throw new Error("Set SMS_PROVIDER=fast2sms in sms.env for real phone OTP.");
  }

  if (isFakeKey(apiKey)) {
    throw new Error("SMS_API_KEY is still a placeholder. Paste the real key from your Fast2SMS dashboard.");
  }

  if (!/^[6-9]\d{9}$/.test(phone || "")) {
    throw new Error("Usage: npm.cmd run sms:test -- 9876543210");
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const params = new URLSearchParams({
    authorization: apiKey,
    route: "otp",
    variables_values: otp,
    numbers: phone
  });

  const response = await fetch(`https://www.fast2sms.com/dev/bulkV2?${params.toString()}`, {
    method: "GET",
    headers: { "cache-control": "no-cache" }
  });

  const text = await response.text();
  console.log(text);

  if (!response.ok || !text.includes('"return":true')) {
    throw new Error("Fast2SMS did not accept the OTP request. Check API key, balance, route, and phone number.");
  }

  console.log(`OTP request accepted for ${phone}.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
