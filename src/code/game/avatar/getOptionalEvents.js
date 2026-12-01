function getOptionalEvents(i) {
  return i != null && typeof i == "object" && "events" in i ? (i.events ?? null) : null;
}
__name(getOptionalEvents, "getOptionalEvents");
