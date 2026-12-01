var PickUpAllItemsFromRoomResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PickUpAllItemsFromRoomResultEvent");
  }
  constructor(e) {
    super(e, PickUpAllItemsFromRoomResultParser);
  }
  getParser() {
    let e = this.parser;
    if (!(e instanceof PickUpAllItemsFromRoomResultParser))
      throw new Error("PickUpAllItemsFromRoomResultEvent requires a PickUpAllItemsFromRoomResultParser");
    return e;
  }
};
