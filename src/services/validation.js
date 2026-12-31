// Limits from the AI team's contract (contract_rules.json).
export const EMAIL_MAX = 254;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 64; // his rule (the AI contract allows up to 128)

export const isEmail = (value) => {
  const text = value.trim();
  return text.length <= EMAIL_MAX && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text);
};

// Popular email providers. An address whose domain is one of these with a
// letter missing (gmail.co, gmai.com, gmil.com ...) is almost surely a typo,
// so Register refuses it and suggests the correct domain.
const KNOWN_EMAIL_DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
  "live.com",
  "mail.com",
];

// Returns the provider the address was probably meant for, or null.
export function misspelledEmailDomain(value) {
  const domain = value.trim().toLowerCase().split("@")[1];
  if (!domain || KNOWN_EMAIL_DOMAINS.includes(domain)) return null;
  return (
    KNOWN_EMAIL_DOMAINS.find((known) =>
      Array.from(
        known,
        (_, i) => known.slice(0, i) + known.slice(i + 1),
      ).includes(domain),
    ) ?? null
  );
}

// Password strength, used by the indicator and by the Register rule.
//   Strong = 8+ characters with a lowercase letter, an uppercase letter,
//            a number and a symbol.
//   Medium = 8+ characters with a letter and a number (something is missing
//            from the strong list).
//   Weak   = everything else.
// Returns 0 (weak), 1 (medium) or 2 (strong).
export function passwordStrength(value) {
  const hasLower = /[a-z]/.test(value);
  const hasUpper = /[A-Z]/.test(value);
  const hasNumber = /\d/.test(value);
  const hasSymbol = /[^A-Za-z0-9]/.test(value);
  if (value.length < PASSWORD_MIN) return 0;
  if (hasLower && hasUpper && hasNumber && hasSymbol) return 2;
  if ((hasLower || hasUpper) && hasNumber) return 1;
  return 0;
}

// github_url rule: https only, host github.com, a profile path only
// (^/[A-Za-z0-9-]{1,39}/?$). No port, query, fragment or user info.
export const isGithubProfileUrl = (value) =>
  /^https:\/\/github\.com\/[A-Za-z0-9-]{1,39}\/?$/i.test(value.trim());

export const formatSize = (bytes) => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// contract_rules.json: "verify by content, not only extension".
// PDF files start with "%PDF"; DOCX files are zip containers ("PK\x03\x04").
export async function sniffFileType(file) {
  const bytes = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
  if (hex === "25504446") return "pdf";
  if (hex === "504b0304") return "zip";
  return null;
}
