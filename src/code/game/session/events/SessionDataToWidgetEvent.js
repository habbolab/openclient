var SessionDataToWidgetEvent = class extends SessionDataEvent {
  static {
    __name(this, "SessionDataToWidgetEvent");
  }
  static PURCHASABLE_STYLES_UPDATED = "SDTWE_PURCHASABLE_STYLES_UPDATED";
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
