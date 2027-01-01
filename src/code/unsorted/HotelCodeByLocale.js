var HotelCodeByLocale = new Map([
  ["en", "hhus"],
  ["pt", "hhbr"],
  ["de", "hhde"],
  ["es", "hhes"],
  ["fi", "hhfi"],
  ["fr", "hhfr"],
  ["it", "hhit"],
  ["nl", "hhnl"],
  ["tr", "hhtr"],
  ["s2", "hhs2"],
  ["s1", "hhs1"],
  ["d63", "d63"],
  ["dev", "dev1"],
  ["duke", "duke"],
]);
function generateRandomId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (value) => value.toString(16).padStart(2, "0")).join(
    "",
  );
}
__name(generateRandomId, "generateRandomId");
