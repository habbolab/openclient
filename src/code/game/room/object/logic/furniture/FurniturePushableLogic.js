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
  processUpdateMessage(e) {
    if (e == null) return;
    let t = e instanceof RoomObjectMoveUpdateMessage ? e : null;
    if (this.object != null && t == null && e.loc != null) {
      let s = this.object.getLocation();
      let o = Vector3d.dif(e.loc, s);
      if (o != null && Math.abs(o.x) < 2 && Math.abs(o.y) < 2) {
        let d = s;
        if (Math.abs(o.x) > 1 || Math.abs(o.y) > 1) {
          d = Vector3d.sum(s, Vector3d.product(o, 0.5));
        }
        if (d != null) {
          let c = e.dir ?? this.object.getDirection();
          if (c == null) return;
          t = new RoomObjectMoveUpdateMessage(d, e.loc, c);
          super.processUpdateMessage(t);
          return;
        }
      }
    }
    if (e.loc != null && t == null) {
      let s = e.dir ?? this.object?.getDirection();
      if (s == null) return;
      t = new RoomObjectMoveUpdateMessage(e.loc, e.loc, s);
      super.processUpdateMessage(t);
    }
    let r = t == null || Number.isNaN(t.animationTime) ? MovingObjectLogic.DEFAULT_UPDATE_INTERVAL : t.animationTime;
    let a = e instanceof RoomObjectDataUpdateMessage ? e : null;
    if (a != null) {
      if (a.state > 0) {
        this.setMoveUpdateInterval(r / this.getUpdateIntervalValue(a.state));
      } else {
        this.setMoveUpdateInterval(1);
      }
      this.handleDataUpdateMessage(a);
      return;
    }
    super.processUpdateMessage(e);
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
  handleDataUpdateMessage(e) {
    let t = this.getAnimationValue(e.state);
    if (t !== e.state) {
      let r = new LegacyStuffData();
      r.setString(String(t));
      e = new RoomObjectDataUpdateMessage(t, r, e.extra);
    }
    super.processUpdateMessage(e);
  }
};
