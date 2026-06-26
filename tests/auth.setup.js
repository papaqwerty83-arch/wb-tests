const { chromium } = require('playwright-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const path = require('path');
const fs = require('fs');
const readline = require('readline');

chromium.use(StealthPlugin());

async function saveSession() {
  const browser = await chromium.launch({ 
    headless: false,
    args: [
      '--disable-blink-features=AutomationControlled',
      '--no-sandbox',
      '--disable-web-security',
    ]
  });
  
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 720 },
  });
  
  const page = await context.newPage();

  console.log('\n=== АВТОРИЗАЦИЯ НА WILDBERRIES ===');
  console.log('1. Открывается браузер со stealth режимом');
  console.log('2. Войди в аккаунт вручную (телефон + SMS)');
  console.log('3. После входа нажми Enter в этом терминале');
  console.log('=====================================\n');

  await page.goto('https://www.wildberries.ru');

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  await new Promise(resolve => rl.question('Нажми Enter после входа в аккаунт...', () => { rl.close(); resolve(); }));

  const authDir = path.join(__dirname, '..', '.auth');
  if (!fs.existsSync(authDir)) fs.mkdirSync(authDir);
  
  await context.storageState({ path: path.join(authDir, 'session.json') });
  console.log('\n✅ Сессия сохранена! Теперь запусти: npm test');
  
  await browser.close();
  process.exit(0);
}

saveSession();
