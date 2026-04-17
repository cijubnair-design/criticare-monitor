// scripts/check.js  —  Playwright browser check for criticare.com
const { chromium } = require('playwright');

const PAGES = [
  {
    label:   'Main Page',
    url:     'https://criticare.com/',
    markers: ['CRITICARE TECHNOLOGIES', 'Products']
  },
  {
    label:   'Login Page',
    url:     'https://criticare.com/my-account/',
    markers: ['Username or Email Address', 'LOG IN']
  },
  {
    label:   'Admin Page',
    url:     'https://criticare.com/wp-admin/',
    markers: ['Dashboard', 'Username or Email Address', 'LOG IN']
  }
];

(async () => {
  const browser = await chromium.launch();
  const results = [];

  for (const pg of PAGES) {
    const ctx  = await browser.newContext();  // fresh session, no cookies
    const page = await ctx.newPage();
    try {
      await page.goto(pg.url, { waitUntil: 'networkidle', timeout: 30000 });
      const bodyText = await page.innerText('body');
      const passed   = pg.markers.some(m => bodyText.includes(m));

      if (passed) {
        results.push({ label: pg.label, url: pg.url, status: 'PASS' });
      } else {
        await page.screenshot({ path: `fail_${pg.label.replace(/ /g,'_')}.png`, fullPage: true });
        results.push({ label: pg.label, url: pg.url, status: 'FAIL',
                       reason: 'Expected text not found in page body' });
      }
    } catch (e) {
      results.push({ label: pg.label, url: pg.url, status: 'FAIL', reason: e.message });
    }
    await ctx.close();
  }

  await browser.close();
  console.log(JSON.stringify(results));  // Power Automate reads this
})();
