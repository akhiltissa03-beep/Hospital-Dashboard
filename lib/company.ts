import { APP_STORE_URL, FACEBOOK_URL, INSTAGRAM_URL, PLAY_STORE_URL, WEBSITE_URL, YOUTUBE_URL } from "./links";

/**
 * Company details for the website footer. Fill these in; empty values stay hidden.
 * (Mirror of Mobile-App/src/company.ts.)
 */
export const COMPANY = {
  name: "LifeLine",
  address: "",
  phone: "",
  email: "",
  website: WEBSITE_URL, // NEXT_PUBLIC_COMPANY_WEBSITE
};

/** The "Chats" link opens an email to this address. Leave empty until it is set up. */
export const SUPPORT_EMAIL = "akhil.zade@outlook.com";

/** Support team phone: used for the tap-to-call link, and its readable form for display. */
export const SUPPORT_PHONE = "+918238374657";
export const SUPPORT_PHONE_DISPLAY = "+91 82383 74657";

export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "1.0.0";

/** Store links for the "Get the app" badges. Leave empty until the app is published. */
export const APP_LINKS = {
  appStore: APP_STORE_URL, // NEXT_PUBLIC_APPSTORE_URL
  playStore: PLAY_STORE_URL, // NEXT_PUBLIC_PLAYSTORE_URL
};

/** Social profile links for "Follow us". Leave empty until the pages exist. */
export const SOCIAL = {
  facebook: FACEBOOK_URL, // NEXT_PUBLIC_FACEBOOK_URL
  instagram: INSTAGRAM_URL, // NEXT_PUBLIC_INSTAGRAM_URL
  youtube: YOUTUBE_URL, // NEXT_PUBLIC_YOUTUBE_URL
};


/** District helpdesk number shown in the header (tap-to-call). */
export const DISTRICT_HELPDESK = "1077";
