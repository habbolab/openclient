var HabboInventoryFurniListParsedEvent = class HabboInventoryFurniListParsedEvent extends FlashEvent {
  constructor(category, bubbles = false, cancelable = false) {
    super(HabboInventoryFurniListParsedEvent.FURNI_LIST_PARSED, bubbles, cancelable);
    this._category = category;
  }
  static {
    __name(this, "HabboInventoryFurniListParsedEvent");
  }
  static FURNI_LIST_PARSED = "HFLPE_FURNI_LIST_PARSED";
  get category() {
    return this._category;
  }
};
