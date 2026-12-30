var picnicRoomIds = new Map([
  ["hhus", 70616906],
  ["hhbr", 153902892],
  ["hhde", 27172224],
  ["hhes", 108856171],
  ["hhfi", 18332366],
  ["hhfr", 46990532],
  ["hhit", 15241118],
  ["hhnl", 39621561],
  ["hhtr", 12581418],
]);
function getHotelKey(hotelId) {
  let country = hotelId === "en" ? "us" : hotelId === "pt" ? "br" : hotelId;
  return country.length === 2 ? `hh${country}` : country;
}
__name(getHotelKey, "getHotelKey");
