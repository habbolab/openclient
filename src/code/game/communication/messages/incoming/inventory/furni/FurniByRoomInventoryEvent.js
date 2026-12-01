var FurniByRoomInventoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniByRoomInventoryEvent");
  }
  constructor(e) {
    super(e, FurniByRoomInventoryParser);
  }
  getParser() {
    let e = this.parser;
    if (!(e instanceof FurniByRoomInventoryParser))
      throw new Error("FurniByRoomInventoryEvent requires a FurniByRoomInventoryParser");
    return e;
  }
};
