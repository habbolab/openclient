var WiredMenuEvent = class extends FlashEvent {
  static {
    __name(this, "WiredMenuEvent");
  }
  static WIRED_MENU_BUTTON_PREFERENCE_CHANGED = "WIRED_MENU_BUTTON_PREFERENCE_CHANGED";
  static PERMISSIONS_CHANGED = "WME_PERMISSIONS_CHANGED";
  constructor(...args) {
    super(...args);
  }
};
