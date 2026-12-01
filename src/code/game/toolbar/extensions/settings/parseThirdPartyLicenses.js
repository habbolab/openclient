function parseThirdPartyLicenses(i) {
  if (!Array.isArray(i) || !i.every((e) => Array.isArray(e) && e.length === 4 && e.every((t) => typeof t == "string")))
    throw new Error("Invalid third-party licenses.");
  return i;
}
__name(parseThirdPartyLicenses, "parseThirdPartyLicenses");
