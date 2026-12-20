var ExtensionViewEvent = class extends FlashEvent {
  static {
    __name(this, "ExtensionViewEvent");
  }
  static EXTENSION_VIEW_RESIZED = "EVE_EXTENSION_VIEW_RESIZED";
  constructor(...args) {
    super(...args);
  }
};
