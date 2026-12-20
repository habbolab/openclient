var CatalogWidgetEvent = class extends FlashEvent {
  static {
    __name(this, "CatalogWidgetEvent");
  }
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
