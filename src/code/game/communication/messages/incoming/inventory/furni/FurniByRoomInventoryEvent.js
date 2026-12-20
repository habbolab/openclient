var FurniByRoomInventoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniByRoomInventoryEvent");
  }
  constructor(callback) {
    super(callback, FurniByRoomInventoryParser);
  }
  getParser() {
    let parser = this.parser;
    if (!(parser instanceof FurniByRoomInventoryParser))
      throw new Error("FurniByRoomInventoryEvent requires a FurniByRoomInventoryParser");
    return parser;
  }
};
