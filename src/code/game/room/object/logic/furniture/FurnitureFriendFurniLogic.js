var FurnitureFriendFurniLogic = class FurnitureFriendFurniLogic extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureFriendFurniLogic");
  }
  static STATE_UNINITIALIZED = -1;
  static STATE_UNLOCKED = 0;
  static STATE_LOCKED = 1;
  state = FurnitureFriendFurniLogic.STATE_UNINITIALIZED;
  get engravingDialogType() {
    return FriendFurniTypeEnum.LOVE_LOCK;
  }
  get contextMenu() {
    return this.state === FurnitureFriendFurniLogic.STATE_UNLOCKED
      ? FurnitureContextMenuTypeEnum.FRIEND_FURNITURE
      : FurnitureContextMenuTypeEnum.DUMMY;
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.FRIEND_FURNITURE_ENGRAVING]);
  }
  initialize(xml) {
    super.initialize(xml);
    this.object
      ?.getModelController()
      ?.setNumber(RoomObjectVariableEnum.FURNITURE_FRIENDFURNI_ENGRAVING_TYPE, this.engravingDialogType);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (dataUpdateMessage != null) {
      let stringArrayData = dataUpdateMessage.data instanceof StringArrayStuffData ? dataUpdateMessage.data : null;
      this.state = stringArrayData != null ? stringArrayData.state : dataUpdateMessage.state;
    }
  }
  useObject() {
    if (this.object != null) {
      if (this.state === FurnitureFriendFurniLogic.STATE_LOCKED) {
        this.eventDispatcher?.dispatchEvent?.(
          new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.FRIEND_FURNITURE_ENGRAVING, this.object),
        );
        return;
      }
      super.useObject();
    }
  }
};
