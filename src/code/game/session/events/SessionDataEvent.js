var SessionDataEvent = class extends FlashEvent {
  static {
    __name(this, "SessionDataEvent");
  }
  static FURNITURE_NAMES_CHANGED = "SESSION_DATA_FURNITURE_NAMES_CHANGED";
  static POSTER_LOCALIZATIONS_LOADED = "SESSION_DATA_POSTER_LOCALIZATIONS_LOADED";
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
