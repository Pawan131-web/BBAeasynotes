# End-to-End Test Report — BBA Easy Notes

**Generated:** `2026-11-27T10:00:06.666Z`  
**Overall Status:** ✅ **ALL TESTS PASSED**  
**Summary:** 3 Passed, 0 Failed, 0 Skipped (3 Total)

---

## Test Execution Summary

| Metric | Count | Percentage |
| :--- | :---: | :---: |
| **Passed** | 3 | 100.0% |
| **Failed** | 0 | 0.0% |
| **Skipped** | 0 | 0.0% |
| **Total Tests** | 3 | 100% |

---

## Detailed Test Results

| Project | Test Case | Status | Duration (s) | Details / Screenshots |
| :--- | :--- | :---: | :---: | :--- |
| Desktop Chromium | Desktop Chromium > 02-home.spec.js > 02. Home Page Interactions > @smoke hero search sends visitor to /notes with right query | ✅ PASS | 5.04 | Verified successfully |
| Desktop Chromium | Desktop Chromium > 02-home.spec.js > 02. Home Page Interactions > header navigation links navigate to correct pages | ✅ PASS | 4.71 | Verified successfully |
| Desktop Chromium | Desktop Chromium > 02-home.spec.js > 02. Home Page Interactions > floating notice board opens, displays published notices, and request form validates/posts | ✅ PASS | 2.38 | Verified successfully |

---

## Reproduction & CI Run Instructions

To re-run the entire Playwright test suite against the local test database:

```bash
# 1. Reset and re-seed the test database
npm --prefix backend run test:db:reset
npm --prefix backend run test:seed

# 2. Run Playwright E2E tests
npm --prefix frontend run test:e2e
```

To view the interactive HTML Playwright report:
```bash
npx --prefix frontend playwright show-report
```
