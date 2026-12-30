var sydneyStop = stop_(660, "Sydney", "roo", true);
var parisStop = stop_(60, "Paris", "tower");
var localizedParisStops = new Map([
  ["hhde", { ...parisStop, city: "Berlin", motif: "gate" }],
  ["hhes", { ...parisStop, city: "Madrid", motif: "sol" }],
  ["hhit", { ...parisStop, city: "Rome", motif: "colosseum" }],
  ["hhnl", { ...parisStop, city: "Amsterdam", motif: "canal" }],
]);
var timezoneStops = [
  stop_(840, "Kiritimati", "island"),
  stop_(825, "Chatham", "flower"),
  stop_(780, "Auckland", "sail"),
  stop_(720, "Suva", "island"),
  sydneyStop,
  stop_(630, "Adelaide", "flower", true),
  stop_(600, "Brisbane", "bridge", true),
  stop_(570, "Darwin", "island", true),
  stop_(540, "Tokyo", "peak"),
  stop_(525, "Eucla", "roo", true),
  stop_(480, "Perth", "sail", true),
  stop_(420, "Bangkok", "bridge"),
  stop_(390, "Yangon", "flower"),
  stop_(360, "Dhaka", "sail"),
  stop_(345, "Kathmandu", "peak"),
  stop_(330, "Mumbai", "flower"),
  stop_(300, "Islamabad", "peak"),
  stop_(270, "Kabul", "flower"),
  stop_(240, "Dubai", "spire"),
  stop_(210, "Tehran", "peak"),
  stop_(180, "Istanbul", "bosphorus"),
  stop_(120, "Helsinki", "cathedral"),
  parisStop,
  stop_(0, "London", "bigBen"),
  stop_(-60, "Praia", "island"),
  stop_(-120, "Nuuk", "aurora"),
  stop_(-180, "Rio", "sugarloaf"),
  stop_(-210, "St John's", "clock"),
  stop_(-240, "San Juan", "island"),
  stop_(-300, "New York", "ball"),
  stop_(-360, "Mexico City", "flower"),
  stop_(-420, "Denver", "peak"),
  stop_(-480, "Los Angeles", "island"),
  stop_(-540, "Anchorage", "aurora"),
  stop_(-570, "Taiohae", "flower"),
  stop_(-600, "Honolulu", "island"),
  stop_(-660, "Pago Pago", "island"),
  stop_(-720, "Baker Island", "ball"),
];
var allStops = [...timezoneStops, ...localizedParisStops.values()];
function findActiveStop(picnicTime, hotelId = "") {
  if (picnicTime < timezoneStops[0].start - 3e5 || picnicTime >= timezoneStops[timezoneStops.length - 1].start + 6e4)
    return null;
  let stop = timezoneStops.find((candidate) => picnicTime < candidate.start + 6e4) ?? null;
  return stop === parisStop ? (localizedParisStops.get(getHotelKey(hotelId)) ?? parisStop) : stop;
}
__name(findActiveStop, "findActiveStop");
