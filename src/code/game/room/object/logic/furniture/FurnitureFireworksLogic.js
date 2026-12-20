var FurnitureFireworksLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureFireworksLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE]);
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (roomSpriteMouseEvent == null || roomGeometry == null || this.object == null) return;
    let newState = null;
    if (roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK)
      switch (roomSpriteMouseEvent.spriteTag) {
        case "start_stop":
          newState = 1;
          break;
        case "reset":
          newState = 2;
          break;
      }
    if (newState != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object, newState),
      );
      return;
    }
    super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object, 0),
      );
    }
  }
  initialize(xml) {
    super.initialize(xml);
    if (xml == null || this.object == null) return;
    let particleSystems = xml.child("particlesystems");
    if (particleSystems.length() !== 0) {
      this.object
        .getModelController()
        .setString(RoomObjectVariableEnum.FURNITURE_FIREWORKS_DATA, String(particleSystems));
    }
  }
};
