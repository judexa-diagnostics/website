// Deploy-time settings, read from Vite env vars at build time (see .env.example).
// Everything here has a safe default, so the site works with no env vars set.
// `import.meta.env` is undefined outside Vite (for example under `node --test`).

const env = import.meta.env || {};

const read = key => (typeof env[key] === 'string' ? env[key].trim() : '');

/** Every shop runs its own inphox app at <shop>.<this domain>. */
export const DEFAULT_SHOP_DOMAIN = 'inphox.net';

/** The central inphox app sign-ups go through. */
export const DEFAULT_PLATFORM_URL = 'https://platform.inphox.net';

/** A setting as the site reads it: the string with spaces around it removed; anything else (unset) is ''. */
const settingText = value => (typeof value === 'string' ? value.trim() : '');
const withoutTrailingSlash = url => url.replace(/\/+$/, '');

/** phone-intake's billing service, without a trailing slash: the sign-up path until the platform is
 *  live. Used only when VITE_PLATFORM_URL is not set (.env.production sets it today). */
export const billingBaseUrl = withoutTrailingSlash(read('VITE_BILLING_BASE_URL'));

/** The VITE_PLATFORM_URL value that turns the platform off (any case, spaces around it ignored). One rule for the site
 *  and for vite.config.js, which refuses it in a build (ledger b28-4). */
export const PLATFORM_OFF_SETTING = 'off';
export function platformTurnedOff(setting) {
  return typeof setting === 'string' && setting.trim().toLowerCase() === PLATFORM_OFF_SETTING;
}

/** Base URL of the inphox platform for these two settings, without a trailing slash, or '' while sign-ups go to
 *  phone-intake. VITE_PLATFORM_URL wins; else VITE_BILLING_BASE_URL (phone-intake); else the default platform.
 *  VITE_PLATFORM_URL=off keeps both forms client-side (a local preview that must not create sign-ups). */
export function platformUrlFor(platformValue, billingValue) {
  const platformSetting = settingText(platformValue);
  if (platformTurnedOff(platformSetting)) return '';
  if (!platformSetting && withoutTrailingSlash(settingText(billingValue))) return '';
  return withoutTrailingSlash(platformSetting || DEFAULT_PLATFORM_URL);
}

/** Endpoint the Contact form posts to for these two settings, or null: the form then stays client-side only (it
 *  shows "Request received" and sends nothing). vite.config.js refuses a build for which this is null (b28-4). */
export function leadActionFor(platformValue, billingValue) {
  const platform = platformUrlFor(platformValue, billingValue);
  if (platform) return `${platform}/inphox/lead`;
  const billing = withoutTrailingSlash(settingText(billingValue));
  if (platformTurnedOff(settingText(platformValue)) || !billing) return null;
  return `${billing}/billing/lead`;
}

export const platformUrl = platformUrlFor(env.VITE_PLATFORM_URL, env.VITE_BILLING_BASE_URL);

/** The domain shops live under: Sign in sends people to https://<shop>.<shopDomain>/web/login. */
export const shopDomain = (read('VITE_SHOP_DOMAIN') || DEFAULT_SHOP_DOMAIN).replace(/^\.+|\.+$/g, '').toLowerCase();

/** The site's own "Sign in to your shop" page (each shop's address, then that shop's sign-in). */
export const SIGNIN_HREF = '/signin';

/** Endpoint the Contact form posts to, or null (platform turned off): the form stays client-side only. */
export const leadAction = leadActionFor(env.VITE_PLATFORM_URL, env.VITE_BILLING_BASE_URL);

/** Sign-up on the hub is open to the public. Until it is (VITE_SIGNUP_OPEN=1, or flip the default), every plan button goes
 *  to Contact: the hub is still behind a password, and a browser password box is a dead end for a visitor. */
export const signupOpen = ['1', 'on', 'true', 'yes'].includes(read('VITE_SIGNUP_OPEN').toLowerCase());

/** The inphox hub, where every plan button sends people to sign up (home.inphox.net/signup?plan=<code>). */
export const hubUrl = (read('VITE_HUB_URL') || 'https://home.inphox.net').replace(/\/+$/, '');

/** Where every Sign in link goes. Once the hub is public (signupOpen), people sign in at the inphox hub
 *  (home.inphox.net/login), which then opens their shop; until then, the site's own "Sign in to your shop" page. */
export const LOGIN_HREF = signupOpen ? `${hubUrl}/login` : SIGNIN_HREF;

/** The company's postal address and phone, shown in the footer (CAN-SPAM, DMCA agent, law-enforcement post).
 *  Empty until the real ones are set: an empty value shows nothing, never a placeholder. */
export const COMPANY_POSTAL_ADDRESS = '375 S 9th Street, Joe West Hall, San Jose, CA 95112';
export const COMPANY_PHONE = '916-582-9140';
// The company's own LinkedIn page (Chris 2026-11-24): Organization sameAs in the JSON-LD and the footer link.
export const COMPANY_LINKEDIN = 'https://www.linkedin.com/company/inphox/';
/** The company's public profiles, each seen live on 2026-12-21, in footer order: the footer links and the Organization
 *  sameAs in the JSON-LD both read this list, so a new profile is one line here. */
export const COMPANY_SOCIALS = [
  { name: 'LinkedIn', url: COMPANY_LINKEDIN },
  { name: 'Facebook', url: 'https://www.facebook.com/inphoxhq' },
  { name: 'Instagram', url: 'https://www.instagram.com/inphoxhq/' },
  { name: 'YouTube', url: 'https://www.youtube.com/@inphoxhq' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@inphoxhq' },
  { name: 'X', url: 'https://x.com/inphoxhq' }
];
export const FOUNDER_NAME = 'Christopher Luk';
export const FOUNDER_TITLE = 'Founder & CEO';
// The one public contact address on the site (Chris 2026-12-19). The founder's own mailbox stays only where it is
// filed: the registered copyright agent on the copyright page.
export const SUPPORT_EMAIL = 'support@inphox.net';
export const FOUNDER_LINKEDIN = 'https://www.linkedin.com/in/christopher-luk-22312331b/';

/** Company facts shown on the About Us page. */
export const COMPANY_LEGAL_NAME = 'inphox LLC';

/** The people shown on the About Us page (founders, leadership, key staff), in this order.
 *  Add a person here and they appear on /about. `linkedin` and `bio` are optional: empty shows nothing. */
/** Alt text for a team photo: who it is and their role, so the photo says the same as the card beside it. */
export const personAlt = p => `${p.name}, ${p.title} of inphox`;

export const TEAM = [
  {
    name: FOUNDER_NAME,
    title: FOUNDER_TITLE,
    group: 'Founder',
    email: SUPPORT_EMAIL,
    linkedin: FOUNDER_LINKEDIN,
    image: '/assets/team/christopher-luk.jpg',
    bio: 'Founded inphox LLC and leads the company. Builds software for shops that buy, fix and resell used electronics.'
  },
  {
    name: 'Sri Vatsa Vuddanti',
    title: 'Co-founder',
    group: 'Co-founder',
    email: '',
    linkedin: 'https://www.linkedin.com/in/srivatsavudd',
    image: '/assets/team/sri-vatsa-vuddanti.jpg',
    bio: 'Computer science student at San José State University. Works on LLM agents and evals, and on controls for the Spartan Racing Formula SAE team.'
  },
  {
    name: 'Iniyan Kannappan',
    title: 'Co-founder',
    group: 'Co-founder',
    email: '',
    linkedin: 'https://www.linkedin.com/in/iniyan-kannappan-492b16315/',
    image: '/assets/team/iniyan-kannappan.jpg',
    bio: 'Computer science and linguistics student at San José State University. Builds software across AI, embedded systems and backend, including for the Spartan Racing Formula SAE Electric team.'
  }
];
