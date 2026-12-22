import { test, expect, type Page } from '@playwright/test';
import Axe from '@axe-core/playwright';
const SITE = 'http://localhost:8099/Showcount/', SERVER = 'http://localhost:8098/';
let errors: string[]; test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && !/status of 4\d\d/.test(m.text()) && errors.push(m.text())); }); test.afterEach(() => expect(errors).toEqual([]));
const press = (p: Page, name: string | RegExp) => p.getByRole('button', { name }).click(), title = (p: Page) => p.getByRole('heading', { level: 1 });
async function tidy(p: Page) { // no accessibility problems, nothing wider than the screen
  await p.waitForTimeout(500); expect((await new Axe({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => [v.id, v.nodes[0].html])).toEqual([]);
  expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
}

test('quick count: a number, a past event, a narrower range', async ({ page }) => {
  await page.goto(SITE); const said = page.locator('.answer'); await expect(said).toContainText('Order'); await tidy(page);
  const range = async () => { const m = (await said.innerText()).match(/from (\d+) to (\d+)/)!; return +m[2] - +m[1]; }, before = await range();
  await page.getByLabel('How many said yes last time').fill('38'); await page.getByLabel('How many came last time').fill('22'); await press(page, 'Add'); await expect(page.getByText(/narrower because of that/)).toBeVisible(); expect(await range()).toBeLessThan(before);
  await page.getByLabel('How bad is running out?').fill('20'); const big = await said.innerText(); await page.getByLabel('How bad is running out?').fill('1'); expect(await said.innerText()).not.toBe(big);
  await page.reload(); await expect(page.locator('.past')).toContainText('38 said yes, 22 came'); await page.getByLabel('How many said yes', { exact: true }).fill(''); await page.getByLabel('How many said maybe').fill(''); await expect(said).toContainText('How many said yes?');
});
test('the example, start to finish', async ({ page }) => {
  await page.goto(SITE + '#x-event'); await expect(title(page)).toContainText('42 said yes'); await tidy(page);
  await press(page, 'Ask everyone'); await press(page, 'Question B'); await expect(page.getByRole('heading', { name: 'Should we order you a plate?' })).toBeVisible(); await tidy(page); await press(page, 'Yes, save me one'); await expect(page.getByText('There’s a plate with your name on it')).toBeVisible();
  await page.getByRole('link', { name: 'Back to the organizer' }).click(); await press(page, 'Skip to the deadline'); await expect(page.getByText(/\d+ of \d+ answered/)).toBeVisible(); await press(page, 'Lock the order'); await expect(page.getByText(/^Hi! Could I order \d+ large pizzas/)).toBeVisible();
  await press(page, 'Skip to the night'); await expect(title(page)).toContainText(/\d+ here/); const n = parseInt(await title(page).innerText()); await press(page, 'Add a walk-in'); await expect(title(page)).toHaveText(`${n + 1} here`); await tidy(page);
  await press(page, 'That’s everyone'); await expect(title(page)).toContainText(`${n + 1} came`); await press(page, 'Too much'); await expect(page.getByRole('button', { name: 'Too much' })).toHaveAttribute('aria-pressed', 'true'); await tidy(page); await page.getByRole('link', { name: 'See how you’re doing overall' }).click(); await expect(title(page)).toContainText('of 6 orders'); await tidy(page);
  await page.getByText('See the SQL').first().click(); await expect(page.locator('pre').first()).toContainText('FROM event_score');
  await page.getByRole('link', { name: 'Events', exact: true }).click(); await expect(page.getByRole('link', { name: 'Trivia night' })).toBeVisible(); await tidy(page);
});
test('a real event that lives in the browser', async ({ page }) => {
  await page.goto(SITE + '#events'); await expect(title(page)).toHaveText('No events yet'); await tidy(page); await page.getByRole('link', { name: 'Make your first event' }).click(); await tidy(page);
  await page.getByLabel(/Your group’s name/).fill('Film club'); await page.getByLabel('Event name').fill('Movie night'); await page.getByLabel('Place').fill('Room 2'); await press(page, 'Make event');
  const list = page.getByLabel(/One person per line/); await list.fill('name,approval_status,checked_in_at\nA,approved,2026-10-01T18:00Z\nB,approved,\nC,declined,'); await expect(page.getByText('This looks like an event that already happened.')).toBeVisible(); await press(page, 'Save as a past event'); await expect(page.getByText('1 past event saved.')).toBeVisible(); await tidy(page);
  await list.fill('Sam\nNoor - maybe\nJo - can’t make it\nLi, yes'); await expect(page.getByText('2 yes, 1 maybe, 1 no.')).toBeVisible(); await press(page, 'Add 4 people'); await expect(title(page)).toContainText('2 said yes');
  await page.getByText('Guest list:').click(); await page.getByLabel('Is Sam coming?').selectOption('Not coming'); await expect(title(page)).toContainText('1 said yes'); await press(page, 'Lock the order'); await expect(title(page)).toContainText('You ordered'); await page.reload(); await expect(title(page)).toContainText('You ordered'); await press(page, 'Unlock'); await press(page, 'Lock the order');
  await page.getByRole('link', { name: 'Open the door list' }).click(); await press(page, 'That’s everyone'); await expect(page.getByText('Mark who came first.')).toBeVisible(); await press(page, 'Li'); await expect(title(page)).toHaveText('1 here'); await press(page, 'That’s everyone'); await expect(title(page)).toContainText('1 came'); await press(page, 'Erase guest names'); await expect(page.getByText('Names erased')).toBeVisible();
});
test('a rush at the door: every tap counts', async ({ page }) => {
  await page.goto(SITE + '#x-event'); await press(page, 'Lock the order'); await page.getByRole('link', { name: 'Open the door list' }).click(); await expect(title(page)).toHaveText('0 here');
  await page.evaluate(() => [...document.querySelectorAll<HTMLButtonElement>('.door button')].slice(0, 25).forEach(b => b.click())); await expect(title(page)).toHaveText('25 here'); await page.waitForTimeout(1500); await page.getByRole('link', { name: 'Back' }).click(); await page.getByRole('link', { name: 'Open the door list' }).click(); await expect(title(page)).toHaveText('25 here');
});
test('two orders that felt too big lead to a hint', async ({ page }) => {
  await page.goto(SITE + '#x-event'); await expect(page.getByText('Your last two orders felt like too much.')).toBeVisible(); await press(page, 'Use 2'); await expect(page.getByText('wasting 2 plates')).toBeVisible(); await expect(page.getByText('Your last two orders felt')).toBeHidden();
});
test('a shared count opens for someone else', async ({ page }) => {
  await page.goto(SITE + '#c-20-0-0-3-1-1300-426f786564206d65616c-18-0-9'); await expect(page.getByText('Someone shared this count with you.')).toBeVisible(); await expect(page.locator('.answer')).toContainText('boxed meals'); await expect(page.locator('.past')).toContainText('18 said yes, 9 came'); await tidy(page);
  await page.goto(SITE + '#c-20-x'); await expect(page.getByText('That link got cut off')).toBeVisible();
});
test('product health, with invented groups', async ({ page }) => { await page.goto(SITE + '#health'); await expect(title(page)).toContainText('of orders beat feeding every yes'); await expect(page.getByText('Invented groups')).toBeVisible(); await expect(page.locator('.heat tbody tr').first()).toContainText(/[A-Z][a-z]{2}\.? 20\d\d/); await expect(page.getByText('Invalid Date')).toHaveCount(0); await tidy(page); });
test('back up here, bring it back somewhere else', async ({ page, browser }) => {
  await page.goto(SITE + '#new'); await page.getByLabel(/Your group’s name/).fill('Film club'); await page.getByLabel('Event name').fill('Movie night'); await page.getByLabel('Place').fill('Room 2'); await press(page, 'Make event'); await page.getByLabel(/One person per line/).fill('Sam\nTheo - depends lol\nJo - out\nKit - hmmmm'); await expect(page.getByText('Couldn’t read these')).toBeVisible(); await expect(page.getByText('1 yes, 2 maybe, 1 no.')).toBeVisible(); await press(page, 'Add 4 people'); await expect(title(page)).toContainText('1 said yes');
  await page.goto(SITE + '#settings'); await tidy(page); await press(page, 'Make a backup'); const [file] = await Promise.all([page.waitForEvent('download'), press(page, 'Save the file')]), path = await file.path(); await page.getByRole('switch').click(); await expect(page.getByRole('switch')).toBeChecked();
  const other = await (await browser.newContext()).newPage(); await other.goto(SITE + '#settings'); await other.locator('#restore').setInputFiles(path); await expect(title(other)).toHaveText('Settings'); await other.goto(SITE + '#events'); await expect(title(other)).toHaveText('Film club'); await expect(other.getByRole('link', { name: /Movie night/ })).toBeVisible();
});
test('hosted: guests answer from their own phones', async ({ page, browser }) => {
  await page.goto(SERVER + '#new'); await page.getByLabel(/Your group’s name/).fill('<b>Chess & Co</b>'); await page.getByLabel('Event name').fill('Blitz'); await page.getByLabel('Place').fill('Room 3'); await press(page, 'Make event');
  const invite = (await page.locator('.copy').innerText()).match(/http\S+/)![0], guests: Page[] = [];
  for (const name of ['Ana', 'Bo', 'Cy']) { const g = await (await browser.newContext()).newPage(); await g.goto(invite); await press(g, 'I’ll be there'); await expect(g.getByText('Add your name first.')).toBeVisible(); await g.getByLabel('Your name').fill(name); await press(g, 'I’ll be there'); await expect(g.getByText('You’re on the list')).toBeVisible(); guests.push(g); }
  await tidy(guests[0]); await page.reload(); await expect(title(page)).toContainText('3 said yes'); await press(page, 'Ask everyone'); await expect(page.getByText('0 of 3 answered')).toBeVisible();
  await guests[0].reload(); await guests[0].getByRole('button', { name: /No, give mine away|I can’t make it/ }).click(); await expect(guests[0].getByText('Thanks for telling us')).toBeVisible(); await page.reload(); await expect(page.getByText('1 of 3 answered')).toBeVisible(); await press(page, 'Lock the order');
  await guests[1].reload(); await expect(guests[1].getByText('Answers are locked now')).toBeVisible(); await page.goto(SERVER + '#events'); await expect(title(page)).toHaveText('<b>Chess & Co</b>'); await page.getByText('Your organizer link').click(); const key = await page.locator('.copy').innerText();
  const other = await (await browser.newContext()).newPage(); await other.goto(key); await expect(title(other)).toHaveText('<b>Chess & Co</b>'); expect(other.url()).not.toContain('#o-'); await other.goto(SERVER + '#g-nope'); await other.reload(); await expect(other.getByText('We couldn’t open that link')).toBeVisible();
  await other.goto(SERVER + '#x-event'); await expect(title(other)).toContainText('42 said yes');
});
test('in the dark', async ({ page }) => { await page.emulateMedia({ colorScheme: 'dark' }); for (const h of ['', '#x-event', '#x-results', '#x-settings', '#health', '#how']) { await page.goto(SITE + h); await page.reload(); await expect(title(page)).toBeVisible(); await tidy(page); } });
