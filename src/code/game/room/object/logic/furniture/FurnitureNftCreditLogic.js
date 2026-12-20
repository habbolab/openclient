var FurnitureNftCreditLogic = class FurnitureNftCreditLogic extends FurnitureLogic {
  static {
    __name(this, "FurnitureNftCreditLogic");
  }
  static EMERALD_HAND_TYPE = "nft_emerald_emerhand";
  static EMERALD_EGG_TYPE = "nft_emerald_eggmerald";
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.CREDITFURNI]);
  }
  initialize(xml) {
    super.initialize(xml);
    if (xml == null || this.object == null) return;
    let type = this.object.getType();
    let trailingDigits = type.match(/\d+$/);
    let creditValue = trailingDigits != null ? Number.parseInt(trailingDigits[0], 10) : Number.NaN;
    if (Number.isNaN(creditValue)) {
      if (type === FurnitureNftCreditLogic.EMERALD_HAND_TYPE) {
        creditValue = 15e3;
      } else {
        if (type === FurnitureNftCreditLogic.EMERALD_EGG_TYPE) {
          creditValue = 2e3;
        }
      }
    }
    this.object.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_CREDIT_VALUE, creditValue);
    this.object.getModelController().setString(RoomObjectVariableEnum.FURNITURE_NFT_CREDIT, "true");
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(roomSpriteMouseEvent == null || roomGeometry == null || this.object == null)) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.useObject();
        return;
      }
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
    }
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.CREDITFURNI, this.object),
      );
    }
    super.useObject();
  }
};
