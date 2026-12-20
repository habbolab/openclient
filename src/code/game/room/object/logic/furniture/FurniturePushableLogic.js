var FurniturePushableLogic = class FurniturePushableLogic extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurniturePushableLogic");
  }
  static ANIMATION_NOT_MOVING = 0;
  static MAX_ANIMATION_COUNT = 10;
  _oldLocation = new Vector3d();
  constructor() {
    super();
    this.setMoveUpdateInterval(MovingObjectLogic.DEFAULT_UPDATE_INTERVAL);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    if (roomObjectUpdateMessage == null) return;
    let t = roomObjectUpdateMessage instanceof RoomObjectMoveUpdateMessage ? roomObjectUpdateMessage : null;
    if (this.object != null && t == null && roomObjectUpdateMessage.loc != null) {
      let location = this.object.getLocation();
      let o = Vector3d.dif(roomObjectUpdateMessage.loc, location);
      if (o != null && Math.abs(o.x) < 2 && Math.abs(o.y) < 2) {
        let d = location;
        if (Math.abs(o.x) > 1 || Math.abs(o.y) > 1) {
          d = Vector3d.sum(location, Vector3d.product(o, 0.5));
        }
        if (d != null) {
          let dir = roomObjectUpdateMessage.dir ?? this.object.getDirection();
          if (dir == null) return;
          t = new RoomObjectMoveUpdateMessage(d, roomObjectUpdateMessage.loc, dir);
          super.processUpdateMessage(t);
          return;
        }
      }
    }
    if (roomObjectUpdateMessage.loc != null && t == null) {
      let dir = roomObjectUpdateMessage.dir ?? this.object?.getDirection();
      if (dir == null) return;
      t = new RoomObjectMoveUpdateMessage(roomObjectUpdateMessage.loc, roomObjectUpdateMessage.loc, dir);
      super.processUpdateMessage(t);
    }
    let r = t == null || Number.isNaN(t.animationTime) ? MovingObjectLogic.DEFAULT_UPDATE_INTERVAL : t.animationTime;
    let a = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (a != null) {
      if (a.state > 0) {
        this.setMoveUpdateInterval(r / this.getUpdateIntervalValue(a.state));
      } else {
        this.setMoveUpdateInterval(1);
      }
      this.handleDataUpdateMessage(a);
      return;
    }
    super.processUpdateMessage(roomObjectUpdateMessage);
  }
  update(e) {
    if (this.object != null) {
      this._oldLocation.assign(this.object.getLocation());
      super.update(e);
      if (
        (Vector3d.dif(this.object.getLocation(), this._oldLocation)?.length ?? 0) === 0 &&
        this.object.getState(0) !== FurniturePushableLogic.ANIMATION_NOT_MOVING
      ) {
        this.object.setState(FurniturePushableLogic.ANIMATION_NOT_MOVING, 0);
      }
    }
  }
  getUpdateIntervalValue(e) {
    return Math.trunc(e / FurniturePushableLogic.MAX_ANIMATION_COUNT);
  }
  getAnimationValue(e) {
    return e % FurniturePushableLogic.MAX_ANIMATION_COUNT;
  }
  handleDataUpdateMessage(roomObjectDataUpdateMessage) {
    let animationValue = this.getAnimationValue(roomObjectDataUpdateMessage.state);
    if (animationValue !== roomObjectDataUpdateMessage.state) {
      let legacyStuffData = new LegacyStuffData();
      legacyStuffData.setString(String(animationValue));
      roomObjectDataUpdateMessage = new RoomObjectDataUpdateMessage(
        animationValue,
        legacyStuffData,
        roomObjectDataUpdateMessage.extra,
      );
    }
    super.processUpdateMessage(roomObjectDataUpdateMessage);
  }
};
