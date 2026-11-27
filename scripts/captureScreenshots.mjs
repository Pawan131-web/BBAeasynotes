import { chromium } from "playwright";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const target = process.argv[2] || "before";
const outDir = path.resolve(__dirname, `../../scratch/screenshots/${target}`);
fs.mkdirSync(outDir, { recursive: true });

async function run() {
  const browser = await chromium.launch();

  const scenarios = [
    { name: "hub-1280", url: "http://localhost:3000/resources/past-questions", width: 1280, height: 800 },
    { name: "hub-375", url: "http://localhost:3000/resources/past-questions", width: 375, height: 812 },
    { name: "semester-1280", url: "http://localhost:3000/resources/past-questions/tu/semester-1", width: 1280, height: 800 },
    { name: "semester-375", url: "http://localhost:3000/resources/past-questions/tu/semester-1", width: 375, height: 812 },
    { name: "viewer-1280", url: "http://localhost:3000/resources/past-questions/tu/semester-1?subject=business-mathematics-i&paper=business-mathematics-i-2024", width: 1280, height: 800 },
    { name: "viewer-375", url: "http://localhost:3000/resources/past-questions/tu/semester-1?subject=business-mathematics-i&paper=business-mathematics-i-2024", width: 375, height: 812 },
  ];

  for (const s of scenarios) {
    const page = await browser.newPage({
      viewport: { width: s.width, height: s.height },
    });
    await page.goto(s.url, { waitUntil: "networkidle" });
    await page.waitForTimeout(1000);
    const filePath = path.join(outDir, `${s.name}.png`);
    await page.screenshot({ path: filePath, fullPage: false });
    console.log(`Saved ${s.name} to ${filePath}`);
    await page.close();
  }

  await browser.close();
  console.log(`All ${target} screenshots captured successfully.`);

  if (target === "after") {
    console.log("\n--- Screenshot Comparison ---");
    const beforeDir = path.resolve(__dirname, "../../scratch/screenshots/before");
    for (const s of scenarios) {
      const beforeFile = path.join(beforeDir, `${s.name}.png`);
      const afterFile = path.join(outDir, `${s.name}.png`);
      if (fs.existsSync(beforeFile) && fs.existsSync(afterFile)) {
        const bBuf = fs.readFileSync(beforeFile);
        const aBuf = fs.readFileSync(afterFile);
        const match = bBuf.equals(aBuf);
        console.log(`[${s.name}] Exact byte match: ${match ? "YES (100% IDENTICAL)" : "DIFF DETECTED"}`);
        if (!match) {
          console.log(`  Before size: ${bBuf.length} bytes, After size: ${aBuf.length} bytes`);
        }
      }
    }
  }
}

run().catch((err) => {
  console.error("Screenshot error:", err);
  process.exit(1);
});
