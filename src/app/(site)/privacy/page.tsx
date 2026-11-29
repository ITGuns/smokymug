import type { Metadata } from "next";
import { getRestaurant } from "@/lib/data/restaurant";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What The Smoky Mug website collects, the services it uses, and how to reach us about your information.",
  alternates: { canonical: "/privacy" },
};

/** Dan, 28 Nov: "Want a simple privacy page? ... Yes please. We follow standard privacy policy
 *  standards as they're built into the platforms we use." Every statement below describes what
 *  this codebase does (forms, the GA4 tag, the motion preference) or names a service the site
 *  links to. Keep it that way: when a form, tag or vendor changes, change this page with it. */
const UPDATED = "November 30, 2026";

export default async function PrivacyPage() {
  const r = await getRestaurant();
  const tel = `tel:+1${r.phone.replace(/\D/g, "")}`;
  const link = "font-semibold text-ember-600 underline-offset-4 hover:underline";
  return (
    <>
      <section className="grain relative overflow-hidden bg-charcoal-950 pb-12 pt-32 text-cream-50 md:pt-40">
        <div className="container-site relative z-[2]">
          <p className="eyebrow text-teal-300">Privacy policy</p>
          <h1 className="mt-4 font-display text-[clamp(2.8rem,7vw,6rem)] font-semibold leading-[0.95] tracking-[-0.02em] display-wonk">Privacy.</h1>
          <p className="mt-4 text-[15px] text-cream-100/70">Last updated {UPDATED}</p>
        </div>
      </section>
      <section className="bg-cream-100 py-14 lg:py-20">
        <div className="container-site max-w-3xl space-y-10 text-[16px] leading-relaxed text-charcoal-800">
          <p>
            This page explains what {r.name} website collects when you visit, which outside services it uses, and how to reach us about your
            information.
          </p>

          <div>
            <h2 className="font-display text-2xl font-semibold text-charcoal-900">What you send us</h2>
            <p className="mt-3">
              When you send a catering inquiry or another form on this website, we receive what you type: your name, email address, phone number
              and the details of your request. It goes to {r.name} team so we can reply to you. We use it for that purpose.
            </p>
            <p className="mt-3">This website does not take card payments and does not ask for card details.</p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-semibold text-charcoal-900">Analytics and cookies</h2>
            <p className="mt-3">
              We use Google Analytics to understand how the website is used, such as which pages are visited and what kind of device is used.
              Google Analytics sets cookies in your browser to do this. Google explains how it handles this information in its{" "}
              <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className={link}>
                privacy policy
              </a>
              , and offers a{" "}
              <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className={link}>
                browser add-on to opt out
              </a>
              .
            </p>
            <p className="mt-3">If you pause the animations on this website, your browser remembers that choice on your device.</p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-semibold text-charcoal-900">Services run by other companies</h2>
            <p className="mt-3">Some things you can do from this website happen on services run by other companies:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Online ordering, reservations, and the loyalty and newsletter sign-up are provided by SpotOn.</li>
              <li>Gift card purchases and balance checks are provided by SecureTree.</li>
              <li>The map on our pages is provided by Google Maps.</li>
            </ul>
            <p className="mt-3">
              What you enter on those services goes to them and is covered by their own privacy policies. When you join the loyalty program or
              newsletter, you can unsubscribe at any time using the instructions in the messages you receive.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-semibold text-charcoal-900">Contact us</h2>
            <p className="mt-3">
              To ask what information we hold from a form you sent through this website, or to ask us to delete it, email{" "}
              <a href={`mailto:${r.email}`} className={link}>
                {r.email}
              </a>{" "}
              or call{" "}
              <a href={tel} className={link}>
                {r.phone}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
