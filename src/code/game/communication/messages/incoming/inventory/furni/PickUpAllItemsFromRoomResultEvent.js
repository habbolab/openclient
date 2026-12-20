var PickUpAllItemsFromRoomResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PickUpAllItemsFromRoomResultEvent");
  }
  constructor(callback) {
    super(callback, PickUpAllItemsFromRoomResultParser);
  }
  getParser() {
    let parser = this.parser;
    if (!(parser instanceof PickUpAllItemsFromRoomResultParser))
      throw new Error("PickUpAllItemsFromRoomResultEvent requires a PickUpAllItemsFromRoomResultParser");
    return parser;
  }
};
