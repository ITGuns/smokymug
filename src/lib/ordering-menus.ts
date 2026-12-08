/**
 * Board H01 ("Should be dropdown routing to the 3 separate ordering menus") +
 * NW03-1 ("drops into 2 to 3 options (depending on whether holiday preorder
 * menu is active): Restaurant, Express Catering, Holiday Preorder"). Phase 2,
 * built 4 Nov 2026 (docs/phase2-ordering-spec.md 2.3):
 * - Restaurant: /menu (the NW03 "All Day" tile links to this page too).
 * - Express Catering: its ordering page while its switch is on, else /catering.
 * - Holiday Preorder: listed only while its switch is on.
 */
export type OrderingSwitches = { expressOn: boolean; holidayOn: boolean };

export const EXPRESS_PATH = "/menus/express-catering";
export const HOLIDAY_PATH = "/menus/holiday-preorders";
/** Guns, 1 Dec 2026: Dan runs this season's holiday preorder on his Squarespace site (his 28 Nov
 *  note: "Might make sense for me to just run this via squarespace so as not to rush it"), so the
 *  catering page links out to it. Dan, after launch: "The holiday preorders menu loads in from
 *  'Express Catering' and not 'Holiday'. Just a quick link change", so the HOLIDAY PREORDERS tile on
 *  /menus opens it too while the built-in page is switched off. Set this to null when that page
 *  closes; the built-in Holiday Preorders page (Admin, Menu, Ordering) wins whenever it is on. */
export const HOLIDAY_EXTERNAL_URL: string | null = "https://smokymug.squarespace.com/holiday";

export function orderingMenus(s: OrderingSwitches): { label: string; href: string }[] {
  return [
    { label: "Restaurant", href: "/menu" },
    { label: "Express Catering", href: s.expressOn ? EXPRESS_PATH : "/catering" },
    ...(s.holidayOn ? [{ label: "Holiday Preorder", href: HOLIDAY_PATH }] : []),
  ];
}

/** Drawer "Menus" accordion (P4 override, 4 Nov): the ordering pages that are on, nothing else. */
export function liveOrderingLinks(s: OrderingSwitches): { label: string; href: string }[] {
  return [
    ...(s.expressOn ? [{ label: "Express Catering", href: EXPRESS_PATH }] : []),
    ...(s.holidayOn ? [{ label: "Holiday Preorder", href: HOLIDAY_PATH }] : []),
  ];
}
