import { expect, test } from "@playwright/test";
import { RESTAURANT } from "../../../src/db/seed-data/restaurant";

test.describe("Homepage", () => {
  test("renders hero, navigation and every section from the database", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/The Smoky Mug \| Texas Craft BBQ/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Smoked low. Brewed slow.");
    // R2-01: the subhead renders as two lines (one block span per sentence)
    await expect(page.getByText("Craft Tex Mex & Barbecue Restaurant.", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Coffee, cocktail, and pastry programs included.").first()).toBeVisible();

    const nav = page.getByRole("navigation", { name: "Primary" });
    // P1 (3 Nov): Calendar replaced Gallery in the nav; NW03-3 (4 Nov): "Menus" lands on /menus
    await expect(nav.getByRole("link")).toHaveText(["Menus", "Our Story", "Catering", "Calendar", "Contact"], { ignoreCase: true });
    await expect(nav.getByRole("link", { name: "Menus" })).toHaveAttribute("href", "/menus");
    await expect(page.getByRole("banner").getByRole("link", { name: "Book a Table" })).toBeVisible();
    // Board H01: [Book a Table] [ORDER NOW], Order Now rightmost; Dan, 16 Nov: it opens the seeded SpotOn ordering link in a new tab
    const orderNow = page.getByRole("banner").getByRole("link", { name: "Order Now" });
    await expect(orderNow).toHaveAttribute("href", RESTAURANT.orderUrl!);
    await expect(orderNow).toHaveAttribute("target", "_blank");
    await expect(orderNow).toHaveAttribute("rel", "noopener noreferrer");
    const [bookBox, orderBox] = await Promise.all([page.getByRole("banner").getByRole("link", { name: "Book a Table" }).boundingBox(), orderNow.boundingBox()]);
    expect(orderBox!.x).toBeGreaterThan(bookBox!.x);
    // H01 + NW03-1: Explore Menu drops to the ordering menus (both phase 2 switches off: 2 options)
    await page.getByRole("button", { name: "Explore Menu" }).click();
    await expect(page.getByRole("link", { name: "Restaurant", exact: true })).toHaveAttribute("href", "/menu");
    await expect(page.getByRole("link", { name: "Express Catering", exact: true })).toHaveAttribute("href", "/catering");
    await expect(page.getByRole("link", { name: "Holiday Preorder", exact: true })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("banner")).toContainText("2930 North Avenue");
    await expect(page.getByRole("banner")).toContainText("(804) 562-3722");
    const banner = page.getByRole("banner");
    await expect(banner.getByRole("link", { name: "Instagram" })).toHaveAttribute("href", "https://www.instagram.com/thesmokymug");
    await expect(banner.getByRole("link", { name: "Facebook" })).toHaveAttribute("href", "https://www.facebook.com/thesmokymug");
    await expect(banner.getByRole("link", { name: "Facebook" })).toHaveAttribute("target", "_blank");
    await expect(banner.getByRole("link", { name: /^Email / })).toHaveAttribute("href", "mailto:thesmokymug@gmail.com");

    // Dan, 16 Nov: the intro headline reads in three lines
    for (const heading of ["All Day Craft Tex Mex & BBQ Kitchen", "Best authentic wood-fired smokehouse in Richmond.", "Signature plates", "Hours", "Catering & events", "Gallery", "Gift cards & loyalty", "Visit us in Brookland Park."]) {
      const h = page.locator("main").getByRole("heading", { name: heading, exact: true });
      await h.scrollIntoViewIfNeeded();
      await expect(h).toBeVisible();
    }
    await expect(page.getByRole("link", { name: /Hatch Chile Mac n Cheese/ })).toBeVisible();
    await expect(page.locator("footer")).toContainText("Tue–Thu");
    // Dan, 24 Nov: loyalty is his SpotOn link. 28 Nov: gift card links, his loyalty line, and a newsletter card on the same sign-up
    const main = page.locator("main"), footer = page.locator("footer");
    await expect(footer.getByRole("link", { name: /^Loyalty/ })).toHaveAttribute("href", "https://l.spoton.com/XGR6MV");
    await expect(main.getByRole("link", { name: /Join Loyalty/ })).toHaveAttribute("href", "https://l.spoton.com/XGR6MV");
    await expect(main.getByText("Earn points for every dollar spent. Use points for free deliciousness.")).toBeVisible();
    await expect(main.getByRole("link", { name: /Buy a Gift Card/ })).toHaveAttribute("href", "https://smokymug.shop.securetree.com/egift-card");
    await expect(main.getByRole("link", { name: /Check Gift Card Balance/ })).toHaveAttribute("href", "https://lookup.app.securetree.com/lookup/smokymug");
    await expect(main.getByRole("link", { name: /Get our Newsletter/ })).toHaveAttribute("href", "https://l.spoton.com/XGR6MV");
    await expect(footer.getByRole("link", { name: /^Gift Cards/ })).toHaveAttribute("href", "https://smokymug.shop.securetree.com/egift-card");
    await expect(footer.getByRole("link", { name: /^Newsletter/ })).toHaveAttribute("href", "https://l.spoton.com/XGR6MV");
    await expect(page.locator('a[href*="toasttab"]')).toHaveCount(0);
    // Dan, 28 Nov: the pit line no longer claims barbecue Tue-Sun
    await expect(main.getByText("Served Tue - Sun through various services.").first()).toBeVisible();
    await expect(page.getByText("Texas craft barbecue Tue-Sun")).toHaveCount(0);
    await expect(page.locator("footer").getByRole("link", { name: "Instagram" }).first()).toHaveAttribute("href", "https://www.instagram.com/thesmokymug");
    await expect(page.locator('iframe[title^="Map showing"]')).toBeVisible();
  });

  test("banner social links can't take focus once the strip collapses, and come back at the top", async ({ page }) => {
    await page.goto("/");
    const facebook = page.getByRole("banner").getByRole("link", { name: "Facebook" });
    // Playwright's role engine does not treat `inert` as hidden, so check the behaviour users get instead.
    const canFocus = () =>
      facebook.evaluate((el) => {
        (el as HTMLElement).focus({ preventScroll: true });
        const focused = document.activeElement === el;
        (el as HTMLElement).blur();
        return focused;
      });
    await expect(facebook).toBeInViewport();
    expect(await canFocus()).toBe(true);

    await page.mouse.wheel(0, 900);
    await expect(facebook).not.toBeInViewport();
    await expect.poll(canFocus).toBe(false);

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(facebook).toBeInViewport();
    await expect.poll(canFocus).toBe(true);
  });

  test("gallery marquee copy is hidden from assistive tech but stays clickable", async ({ page }) => {
    await page.goto("/");
    const copy = page.locator('[aria-hidden="true"]:has(> a[href^="/gallery?photo="])');
    await expect(copy).toHaveCount(1);
    // `inert` would also block mouse/touch clicks on half the photos; untabbable links are enough.
    await expect(copy).not.toHaveAttribute("inert");
    const links = copy.locator("a");
    expect(await links.count()).toBeGreaterThan(0);
    expect(await links.evaluateAll((els) => els.filter((el) => (el as HTMLElement).tabIndex !== -1).length)).toBe(0);
  });

  test("exposes Restaurant structured data and metadata", async ({ page }) => {
    await page.goto("/");
    const json = await page.locator('script[type="application/ld+json"]').first().textContent();
    const data = JSON.parse(json!);
    expect(data["@type"]).toBe("Restaurant");
    expect(data.telephone).toBe("(804) 562-3722");
    expect(data.address.streetAddress).toBe("2930 North Avenue");
    expect(data.openingHoursSpecification.length).toBe(7);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^http:\/\/localhost(:\d+)?\/?$/);
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "The Smoky Mug");
  });

  test("scroll-triggered photo reveals actually reveal (regression)", async ({ page }) => {
    await page.goto("/");
    const intro = page.locator("#story");
    await intro.scrollIntoViewIfNeeded();
    const layer = intro.locator("[style*='clip-path']").first();
    await expect(layer).toHaveAttribute("style", /inset\(0%/, { timeout: 8_000 });
    const story = page.getByRole("heading", { name: "Best authentic wood-fired smokehouse in Richmond." }).locator("xpath=ancestor::section[1]");
    await story.scrollIntoViewIfNeeded();
    await expect(story.locator("img").first()).toBeVisible();
    await expect(story.locator("[style*='clip-path']").first()).toHaveAttribute("style", /inset\(0%/, { timeout: 8_000 });
  });

  test("hero carousel advances and can be controlled", async ({ page }) => {
    await page.goto("/");
    const hero = page.getByRole("region", { name: "Photo carousel" }).first();
    const tabs = hero.getByRole("tab");
    await expect(tabs).toHaveCount(5);
    await tabs.nth(2).click();
    await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
  });

  test("has no critical console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && !/favicon|404/.test(m.text()) && errors.push(m.text()));
    await page.goto("/");
    await page.mouse.wheel(0, 4000);
    await page.waitForTimeout(1500);
    expect(errors).toEqual([]);
  });
});
