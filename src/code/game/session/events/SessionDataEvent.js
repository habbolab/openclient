var SessionDataEvent = class extends FlashEvent {
  static {
    __name(this, "SessionDataEvent");
  }
  static _rdafd2ce947d42d = "SESSION_DATA_FURNITURE_NAMES_CHANGED";
  static _rff375bf51cf176 = "SESSION_DATA_POSTER_LOCALIZATIONS_LOADED";
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
