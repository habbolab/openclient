function resolveKeyLocation(keyEvent) {
  switch (Math.trunc(keyEvent.location ?? DOM_KEY_LOCATION_STANDARD)) {
    case DOM_KEY_LOCATION_LEFT:
      return KEY_LOCATION_LEFT;
    case DOM_KEY_LOCATION_RIGHT:
      return KEY_LOCATION_RIGHT;
    case DOM_KEY_LOCATION_NUMPAD:
      return KEY_LOCATION_NUM_PAD;
    default:
      return KEY_LOCATION_STANDARD;
  }
}
__name(resolveKeyLocation, "resolveKeyLocation");
