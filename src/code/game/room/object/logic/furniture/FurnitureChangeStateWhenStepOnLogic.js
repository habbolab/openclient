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
    let t = this.object.getLocation();
    let r = this.object.getDirection();
    let a = this.object.getModel();
    let s = e.targetLoc;
    if (t == null || r == null || a == null || s == null) return;
    let o = a.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X);
    let d = a.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y);
    let c = (Math.trunc(r.x + 45) % 360) / 90;
    if (c === 1 || c === 3) {
      [o, d] = [d, o];
    }
    let f = s.x >= t.x && s.x < t.x + o && s.y >= t.y && s.y < t.y + d;
    this.object.setState(f ? 1 : 0, 0);
  }
};
