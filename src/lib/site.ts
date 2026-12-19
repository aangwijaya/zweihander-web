export type Locale = "en" | "id";
export const translate = (lang: Locale) => (en: string, id: string) =>
  lang === "id" ? id : en;
export const scanner = "https://aangwijaya.github.io/zweihander/";
export const release = "https://github.com/aangwijaya/zweihander/releases";
export const install =
  "cargo install --locked --git https://github.com/aangwijaya/zweihander zwei-tui";
export type Finding = {
  name: string;
  location: string;
  exposure: string;
  access: string;
  index: number;
};
