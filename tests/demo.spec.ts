import { expect, test, type FrameLocator, type Locator, type Page } from "@playwright/test";

/* End-to-end tests against the built demo. The demo keeps its data in the browser, so every test
   starts with a clean shop. The Supabase rules in supabase/ are not covered here. */

const PHONE = "0532 000 00 00";
const DAY = "2027-03-19"; // a Friday nine days after the fixed "today" below; sample bookings only reach seven days

test.beforeEach(async ({ page }) => {
  // Wednesday 10:00 in Istanbul: opening hours and "too soon" rules give the same slots on every run
  await page.context().clock.setFixedTime("2027-03-10T10:00:00+03:00");
});

type Scope = Page | FrameLocator;

async function openDemo(page: Page, shop: "salon" | "cafe" | "bakery") {
  await page.goto("./");
  await page.locator(`[data-sec=${shop}]`).click();
  const panel = page.frameLocator("[data-cerceve=panel]");
  await expect(panel.locator(".pnl-kart").first()).toBeVisible();
  return { customer: page.frameLocator("[data-cerceve=musteri]"), panel };
}

/** Picks an option by its hidden radio or checkbox, the way a customer taps its label. */
const option = (scope: Scope, name: string, value: string) =>
  scope.locator(`label:has(input[name="${name}"][value="${value}"])`);

async function fillBooking(scope: Scope, booking: { name: string; phone?: string; time: string }) {
  await option(scope, "rz-gun", DAY).click();
  await option(scope, "rz-saat", booking.time).click();
  await scope.getByLabel("Adınız").fill(booking.name);
  await scope.getByLabel("Telefon", { exact: true }).fill(booking.phone ?? PHONE);
}

const send = (scope: Scope) => scope.locator("form.rz button[type=submit]").first().click();
const card = (panel: Scope, name: string): Locator => panel.locator(".pnl-kart", { hasText: name });

for (const shop of ["salon", "cafe"] as const) {
  test(`${shop}: a booking reaches the owner, who confirms it`, async ({ page }) => {
    const { customer, panel } = await openDemo(page, shop);
    await fillBooking(customer, { name: "Test Visitor", time: "14:00" });
    await send(customer);

    await expect(customer.getByText("Talebiniz alındı")).toBeVisible();
    await expect(card(panel, "Test Visitor")).toContainText("Onay bekliyor");
    await expect(page.locator("[data-adim='1']")).toHaveClass(/tamam/);

    await card(panel, "Test Visitor").getByRole("button", { name: "Onayla" }).click();
    await expect(page.locator("[data-adim='2']")).toHaveClass(/tamam/);
  });
}

test("bakery: a cake order reaches the owner, who starts it", async ({ page }) => {
  const { customer, panel } = await openDemo(page, "bakery");
  const form = customer.locator("#pasta-form");
  for (const field of ["kisi", "tat", "tema"]) await form.locator(`select[name=${field}]`).selectOption({ index: 1 });
  await form.locator("label.rz-gun:has(input:not([disabled]))").last().click();
  await form.locator("input[name=isim]").fill("Test Visitor");
  await form.locator("input[name=telefon]").fill(PHONE);
  await form.locator("button[type=submit]").click();

  const order = card(panel, "Test Visitor");
  await expect(order).toBeVisible();
  await order.locator("select").first().selectOption("hazirlaniyor");
  await expect(page.locator("[data-adim='2']")).toHaveClass(/tamam/);
});

test("three customers want the same time but the salon has two chairs: the last one is turned away", async ({ page, context }) => {
  // All three see 14:00 as free before anyone sends the form
  const pages = [page, await context.newPage(), await context.newPage()];
  for (const [i, p] of pages.entries()) {
    await p.bringToFront(); // browsers slow down background tabs
    await p.goto("salon/randevu/");
    await fillBooking(p, { name: `Customer ${i + 1}`, phone: `053${i} 000 00 00`, time: "14:00" });
  }
  const last = pages[2];
  for (const p of pages.slice(0, 2)) {
    await p.bringToFront();
    await send(p);
    await expect(p.getByText("Talebiniz alındı")).toBeVisible();
  }
  await last.bringToFront();
  await send(last);
  await expect(last.locator(".rz-hata")).toContainText("az önce başka bir müşteriye verildi");

  // the last customer is offered another time and can still book
  await last.locator(".rz-oneri").first().click();
  await send(last);
  await expect(last.getByText("Talebiniz alındı")).toBeVisible();
  await expect(last.locator(".rz-ozet")).not.toContainText("14:00");
});

test("a wrong phone number is rejected and nothing is sent to the owner", async ({ page }) => {
  const { customer, panel } = await openDemo(page, "salon");
  await fillBooking(customer, { name: "Wrong Number", phone: "12345", time: "14:00" });
  await send(customer);

  await expect(customer.locator(".rz-hata")).toContainText("Telefon");
  await expect(card(panel, "Wrong Number")).toHaveCount(0);
});

test("a customer cancels with the booking code, and the time opens again", async ({ page }) => {
  const slot = option(page, "rz-saat", "14:00").locator("input");
  let code = "";
  for (const phone of ["0531 000 11 11", PHONE]) {
    await page.goto("salon/randevu/");
    await fillBooking(page, { name: "Changed Plans", phone, time: "14:00" });
    await send(page);
    code = (await page.locator(".rz-kod b").textContent()) ?? "";
  }
  await page.goto("salon/randevu/");
  await option(page, "rz-gun", DAY).click();
  await expect(slot).toBeDisabled(); // both chairs are taken

  const cancel = page.locator("#iptal");
  await cancel.getByRole("button", { name: /iptal etmek/ }).click();
  await cancel.getByLabel("Kod").fill(code);
  await cancel.getByLabel(/son 4 hanesi/).fill("9999");
  await cancel.getByRole("button", { name: "Göster" }).click();
  await expect(cancel.getByRole("alert")).toContainText("eşleşmedi");

  await cancel.getByLabel(/son 4 hanesi/).fill("0000");
  await cancel.getByRole("button", { name: "Göster" }).click();
  page.once("dialog", (d) => d.accept());
  await cancel.getByRole("button", { name: "Randevuyu iptal et" }).click();
  await expect(cancel).toContainText("İptal edildi");

  await page.goto("salon/randevu/");
  await option(page, "rz-gun", DAY).click();
  await expect(slot).toBeEnabled();
});

test("resetting the demo removes the visitor's booking", async ({ page }) => {
  const { customer, panel } = await openDemo(page, "salon");
  await fillBooking(customer, { name: "Test Visitor", time: "14:00" });
  await send(customer);
  await expect(card(panel, "Test Visitor")).toBeVisible();

  await page.locator("[data-sifirla]").click();
  await expect(panel.locator(".pnl-kart").first()).toBeVisible();
  await expect(card(panel, "Test Visitor")).toHaveCount(0);
  await expect(page.locator(".tamam")).toHaveCount(0);
});

test("pages fit a phone screen without sideways scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["./", "salon/", "salon/randevu/", "cafe/", "cafe/randevu/", "bakery/", "salon/panel/"]) {
    await page.goto(path);
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(extra, path).toBeLessThanOrEqual(0);
  }
});
