var FurnitureChangeStateWhenStepOnLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureChangeStateWhenStepOnLogic");
  }
  initialize(e) {
    super.initialize(e);
    this.eventDispatcher?.addEventListener?.(RoomToObjectOwnAvatarMoveEvent.MOVE_TO, this.onOwnAvatarMove);
  }
  tearDown() {
    this.eventDispatcher?.removeEventListener?.(RoomToObjectOwnAvatarMoveEvent.MOVE_TO, this.onOwnAvatarMove);
    super.tearDown();
  }
  onOwnAvatarMove = __name((...e) => {
    let [t] = e;
    if (t instanceof RoomToObjectOwnAvatarMoveEvent) {
      this.processOwnAvatarMove(t);
    }
  }, "onOwnAvatarMove");
  processOwnAvatarMove(moveEvent) {
    if (this.object == null) return;
    let location = this.object.getLocation();
    let direction = this.object.getDirection();
    let model = this.object.getModel();
    let targetLoc = moveEvent.targetLoc;
    if (location == null || direction == null || model == null || targetLoc == null) return;
    let sizeX = model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X);
    let sizeY = model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y);
    let directionIndex = (Math.trunc(direction.x + 45) % 360) / 90;
    if (directionIndex === 1 || directionIndex === 3) {
      [sizeX, sizeY] = [sizeY, sizeX];
    }
    let isInside =
      targetLoc.x >= location.x &&
      targetLoc.x < location.x + sizeX &&
      targetLoc.y >= location.y &&
      targetLoc.y < location.y + sizeY;
    this.object.setState(isInside ? 1 : 0, 0);
  }
};
