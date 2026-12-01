// Made by AMRANI Younes Islem & ZERDALI Sidahmed

const fs = require("fs");
const readline = require("readline");

const filePath = process.argv[2];

if (!filePath) {
  console.error("You didn't specify any file.");
  process.exit(1);
} else {
  console.log(`Analyzing file "${filePath}"`);
}

const analyze = async (file) => {
  const stream = fs.createReadStream(file);
  const rl = readline.createInterface({ input: stream });
  let total = 0;
  let errors = 0;
  const urls = {};
  const failedList = [];
  const ipErrors = {};

  for await (const line of rl) {
    // Skip empty lines
    if (!line.trim()) continue;
    const parts = line.split(" ");
    if (parts.length < 9) {
      console.error("Invalid line.");
      continue;
    }
    const ip = parts[0];
    const date = parts[3].slice(1);
    const url = parts[6];
    const status = Number(parts[8]);

    total++;
    urls[url] = (urls[url] || 0) + 1;
    if (status >= 400) {
      errors++;
      failedList.push({ date, ip, url, status });
      ipErrors[ip] = (ipErrors[ip] || 0) + 1;
    }
  }

  const errorRate =
    total > 0 ? ((errors / total) * 100).toFixed(2) + "%" : "0%";

  const suspiciousIps = [];
  for (const ip in ipErrors) {
    if (ipErrors[ip] >= 3) {
      suspiciousIps.push({ ip: ip, count: ipErrors[ip] });
    }
  }

  const urlList = Object.entries(urls);
  urlList.sort((a, b) => b[1] - a[1]);
  const topUrls = urlList.slice(0, 5);

  let report = `# Rapport d'analyse des logs\n\n`;
  report += `- **Nombre total de requêtes :** ${total}\n`;
  report += `- **Taux d'erreur :** ${errorRate}\n\n`;

  report += `## URLs les plus visitées\n`;
  for (const item of topUrls) {
    report += `- ${item[0]} : ${item[1]} visites\n`;
  }

  report += `\n## Requêtes échouées (Codes 400+ et 500+)\n`;
  report += `- **Total des échecs :** ${failedList.length}\n`;
  for (const item of failedList) {
    report += `- [${item.date}] ${item.ip} -> ${item.url} (Code ${item.status})\n`;
  }

  report += `\n## Adresses IP suspectes\n`;
  if (suspiciousIps.length === 0) {
    report += `- Aucune adresse IP suspecte détectée.\n`;
  } else {
    for (const item of suspiciousIps) {
      report += `- ${item.ip} (${item.count} tentatives échouées)\n`;
    }
  }

  fs.writeFileSync("rapport.md", report);
  console.log(report);
  console.log('Report generated in a file with the name: "rapport.md"');
};

analyze(filePath);
