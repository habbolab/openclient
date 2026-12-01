var FurnitureNftCreditLogic = class FurnitureNftCreditLogic extends FurnitureLogic {
  static {
    __name(this, "FurnitureNftCreditLogic");
  }
  static EMERALD_HAND_TYPE = "nft_emerald_emerhand";
  static EMERALD_EGG_TYPE = "nft_emerald_eggmerald";
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.CREDITFURNI]);
  }
  initialize(e) {
    super.initialize(e);
    if (e == null || this.object == null) return;
    let t = this.object.getType();
    let r = t.match(/\d+$/);
    let a = r != null ? Number.parseInt(r[0], 10) : Number.NaN;
    if (Number.isNaN(a)) {
      if (t === FurnitureNftCreditLogic.EMERALD_HAND_TYPE) {
        a = 15e3;
      } else {
        if (t === FurnitureNftCreditLogic.EMERALD_EGG_TYPE) {
          a = 2e3;
        }
      }
    }
    this.object.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_CREDIT_VALUE, a);
    this.object.getModelController().setString(RoomObjectVariableEnum.FURNITURE_NFT_CREDIT, "true");
  }
  mouseEvent(e, t) {
    if (!(e == null || t == null || this.object == null)) {
      if (e.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.useObject();
        return;
      }
      super.mouseEvent(e, t);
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
