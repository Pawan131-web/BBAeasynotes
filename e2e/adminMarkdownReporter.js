// frontend/e2e/adminMarkdownReporter.js
import fs from 'fs';
import path from 'path';

class AdminMarkdownReporter {
  constructor(options = {}) {
    this.outputFile = options.outputFile || path.resolve('e2e/ADMIN_REPORT.md');
    this.results = [];
  }

  onTestEnd(test, result) {
    const project = test.parent?.project()?.name || 'Admin Chromium';
    const title = test.titlePath().slice(1).join(' > ');
    const status = result.status; // 'passed' | 'failed' | 'timedOut' | 'skipped'
    const duration = (result.duration / 1000).toFixed(2);
    const error = result.error ? (result.error.message || String(result.error)).slice(0, 300) : '';

    const reportDir = path.dirname(this.outputFile);
    const screenshots = (result.attachments || [])
      .filter((a) => a.name === 'screenshot' || a.contentType?.startsWith('image/'))
      .map((a) => {
        if (a.path) {
          const rel = path.relative(reportDir, a.path).replace(/\\/g, '/');
          return rel;
        }
        return a.name;
      });

    this.results.push({
      project,
      title,
      status,
      duration,
      error,
      screenshots,
    });
  }

  async onEnd(result) {
    const timestamp = new Date().toISOString();
    const total = this.results.length;
    const passed = this.results.filter((r) => r.status === 'passed').length;
    const failed = this.results.filter((r) => r.status === 'failed' || r.status === 'timedOut').length;
    const skipped = this.results.filter((r) => r.status === 'skipped').length;

    let md = `# Admin Panel End-to-End Test Report (Task ADMT1) — BBA Easy Notes

**Generated:** \`${timestamp}\`  
**Overall Status:** ${failed === 0 ? '✅ **ALL TESTS PASSED**' : `❌ **${failed} TEST(S) FAILED**`}  
**Summary:** ${passed} Passed, ${failed} Failed, ${skipped} Skipped (${total} Total)

---

## Test Execution Summary

| Metric | Count | Percentage |
| :--- | :---: | :---: |
| **Passed** | ${passed} | ${total > 0 ? ((passed / total) * 100).toFixed(1) : 0}% |
| **Failed** | ${failed} | ${total > 0 ? ((failed / total) * 100).toFixed(1) : 0}% |
| **Skipped** | ${skipped} | ${total > 0 ? ((skipped / total) * 100).toFixed(1) : 0}% |
| **Total Tests** | ${total} | 100% |

---

## Detailed Test Results

| Suite / Test Case | Status | Duration (s) | Details / Screenshots / Failure Reason |
| :--- | :---: | :---: | :--- |
`;

    for (const r of this.results) {
      const statusIcon = r.status === 'passed' ? '✅ PASS' : r.status === 'skipped' ? '⚪ SKIPPED' : '❌ FAIL';
      const cleanTitle = r.title.replace(/\|/g, '\\|');
      let note = '';
      if (r.error) {
        note = `**Error:** \`${r.error.replace(/\n/g, ' ').replace(/\|/g, '\\|')}\``;
      }
      if (r.screenshots && r.screenshots.length > 0) {
        note += (note ? ' <br>' : '') + r.screenshots.map((s) => `[Screenshot](${s})`).join(', ');
      }
      if (!note && r.status === 'passed') {
        note = 'Verified successfully';
      } else if (!note && r.status === 'skipped') {
        note = 'Feature not implemented or conditionally skipped';
      }

      md += `| ${cleanTitle} | ${statusIcon} | ${r.duration} | ${note} |\n`;
    }

    md += `
---

## Execution Command

To execute this admin test suite against the local test database:

\`\`\`bash
# 1. Reset and re-seed deterministic fixtures
npm --prefix backend run test:db:reset
npm --prefix backend run test:seed

# 2. Run Admin E2E Test Suite
npm --prefix frontend run test:e2e:admin
\`\`\`

To view the interactive HTML report:
\`\`\`bash
npx --prefix frontend playwright show-report playwright-report-admin
\`\`\`
`;

    const dir = path.dirname(this.outputFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.outputFile, md, 'utf8');
    console.log(`\n[E2E:Admin] Markdown test report written to: ${this.outputFile}`);
  }
}

export default AdminMarkdownReporter;
