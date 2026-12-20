function mapFlashMouseCursor(cursor) {
  switch (cursor) {
    case MouseCursor.BUTTON:
    case MouseCursor.HAND:
      return "pointer";
    case MouseCursor.IBEAM:
      return "text";
    case MouseCursor.AUTO:
    default:
      return "default";
  }
}
__name(mapFlashMouseCursor, "mapFlashMouseCursor");
