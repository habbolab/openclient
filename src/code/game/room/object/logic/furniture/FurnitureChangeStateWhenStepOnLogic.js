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
  processOwnAvatarMove(e) {
    if (this.object == null) return;
    let location = this.object.getLocation();
    let direction = this.object.getDirection();
    let model = this.object.getModel();
    let targetLoc = e.targetLoc;
    if (location == null || direction == null || model == null || targetLoc == null) return;
    let o = model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X);
    let d = model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y);
    let c = (Math.trunc(direction.x + 45) % 360) / 90;
    if (c === 1 || c === 3) {
      [o, d] = [d, o];
    }
    let f =
      targetLoc.x >= location.x &&
      targetLoc.x < location.x + o &&
      targetLoc.y >= location.y &&
      targetLoc.y < location.y + d;
    this.object.setState(f ? 1 : 0, 0);
  }
};
