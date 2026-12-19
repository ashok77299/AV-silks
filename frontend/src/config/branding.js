import logoAsset from "../assets/logo.png";

import { brandName, shortName } from "./brandName.mjs";

export const BRAND = {
  name: brandName,
  shortName,
  tagline: "Six Yards of Heritage",

  logo: logoAsset,
  favicon: "/favicon.svg",

  copyright: `© ${new Date().getFullYear()} ${brandName}. All Rights Reserved.`,

  company: {
    legalName: brandName,
    country: "India"
  }
};
