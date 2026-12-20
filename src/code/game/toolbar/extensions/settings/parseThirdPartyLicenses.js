function parseThirdPartyLicenses(licenses) {
  if (
    !Array.isArray(licenses) ||
    !licenses.every(
      (license) => Array.isArray(license) && license.length === 4 && license.every((field) => typeof field == "string"),
    )
  )
    throw new Error("Invalid third-party licenses.");
  return licenses;
}
__name(parseThirdPartyLicenses, "parseThirdPartyLicenses");
