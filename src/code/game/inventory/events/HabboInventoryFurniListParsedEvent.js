var HabboInventoryFurniListParsedEvent = class HabboInventoryFurniListParsedEvent extends FlashEvent {
  constructor(t, r = false, a = false) {
    super(HabboInventoryFurniListParsedEvent.FURNI_LIST_PARSED, r, a);
    this._category = t;
  }
  static {
    __name(this, "HabboInventoryFurniListParsedEvent");
  }
  static FURNI_LIST_PARSED = "HFLPE_FURNI_LIST_PARSED";
  get category() {
    return this._category;
  }
};
