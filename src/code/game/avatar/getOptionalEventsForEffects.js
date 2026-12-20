function getOptionalEventsForEffects(value) {
  return value != null && typeof value == "object" && "events" in value ? (value.events ?? null) : null;
}
__name(getOptionalEventsForEffects, "getOptionalEvents");
