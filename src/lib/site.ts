import product from "./product.json";

export type Locale = "en" | "id";
export const translate = (lang: Locale) => (en: string, id: string) =>
  lang === "id" ? id : en;
export const productTag = product.tag;
export const repository = "https://github.com/aangwijaya/zweihander";
const latestDownloads = repository + "/releases/latest/download/";
export const quickInstall = product.quickInstall
  ? {
      linux: "curl -fsSL " + latestDownloads + "install.sh | sh",
      windows: "irm " + latestDownloads + "install.ps1 | iex",
    }
  : null;
export const windowsArchive =
  "zwei-" + productTag + "-x86_64-pc-windows-msvc.zip";
export const windowsDownload =
  repository + "/releases/download/" + productTag + "/" + windowsArchive;
export const linuxDownload = (arch: "aarch64" | "x86_64") =>
  `${repository}/releases/download/${productTag}/zwei-${productTag}-${arch}-unknown-linux-musl.tar.gz`;
export const release = `${repository}/releases/tag/${productTag}`;
export const install = `cargo install --locked --git ${repository} --tag ${productTag} zwei-tui`;
export type Finding = {
  name: string;
  location: string;
  exposure: string;
  access: string;
  index: number;
};

export const overviewCopy = (lang: Locale) =>
  translate(lang)(
    "Find leaked secrets and risky settings in your code, Coding Agents, and Linux servers. No uploads. Zero network traffic by default.",
    "Temukan secret yang bocor dan konfigurasi berisiko pada kode, Coding Agent, dan server Linux Anda. Tanpa unggahan. Secara default, audit berjalan tanpa akses jaringan.",
  );
