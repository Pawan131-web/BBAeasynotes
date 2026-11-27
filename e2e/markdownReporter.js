// frontend/e2e/markdownReporter.js
import fs from 'fs';
import path from 'path';

class MarkdownReporter {
  constructor(options = {}) {
    this.outputFile = options.outputFile || path.resolve('e2e/REPORT.md');
    this.results = [];
  }

  onTestEnd(test, result) {
    const project = test.parent?.project()?.name || 'Default';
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

    let md = `# End-to-End Test Report — BBA Easy Notes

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

| Project | Test Case | Status | Duration (s) | Details / Screenshots |
| :--- | :--- | :---: | :---: | :--- |
`;

    for (const r of this.results) {
      const statusIcon = r.status === 'passed' ? '✅ PASS' : r.status === 'skipped' ? '⚪ SKIP' : '❌ FAIL';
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
      }

      md += `| ${r.project} | ${cleanTitle} | ${statusIcon} | ${r.duration} | ${note} |\n`;
    }

    md += `
---

## Reproduction & CI Run Instructions

To re-run the entire Playwright test suite against the local test database:

\`\`\`bash
# 1. Reset and re-seed the test database
npm --prefix backend run test:db:reset
npm --prefix backend run test:seed

# 2. Run Playwright E2E tests
npm --prefix frontend run test:e2e
\`\`\`

To view the interactive HTML Playwright report:
\`\`\`bash
npx --prefix frontend playwright show-report
\`\`\`
`;

    const dir = path.dirname(this.outputFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.outputFile, md, 'utf8');
    console.log(`\n[E2E] Markdown test report written to: ${this.outputFile}`);
  }
}

export default MarkdownReporter;
