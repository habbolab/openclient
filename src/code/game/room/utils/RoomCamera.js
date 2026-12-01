var RoomCamera = class RoomCamera {
  static {
    __name(this, "RoomCamera");
  }
  static MOVE_SPEED_DENOMINATOR = 12;
  _targetId = -1;
  _targetCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
  _targetLoc = null;
  _moveDistance = 0;
  _previousMoveSpeed = 0;
  _maintainPreviousMoveSpeed = false;
  _currentLoc = null;
  _targetObjectLoc = new Vector3d();
  _limitedLocationX = false;
  _limitedLocationY = false;
  _centeredLocX = false;
  _centeredLocY = false;
  _screenWd = 0;
  _screenHt = 0;
  _scale = 0;
  _roomWd = 0;
  _roomHt = 0;
  _geometryUpdateId = -1;
  _scaleChanged = false;
  _followDuration = 0;
  get location() {
    return this._currentLoc;
  }
  get targetId() {
    return this._targetId;
  }
  get targetCategory() {
    return this._targetCategory;
  }
  get targetObjectLoc() {
    return this._targetObjectLoc;
  }
  get limitedLocationX() {
    return this._limitedLocationX;
  }
  get limitedLocationY() {
    return this._limitedLocationY;
  }
  get centeredLocX() {
    return this._centeredLocX;
  }
  get centeredLocY() {
    return this._centeredLocY;
  }
  get screenWd() {
    return this._screenWd;
  }
  get screenHt() {
    return this._screenHt;
  }
  get scale() {
    return this._scale;
  }
  get roomWd() {
    return this._roomWd;
  }
  get roomHt() {
    return this._roomHt;
  }
  get geometryUpdateId() {
    return this._geometryUpdateId;
  }
  get isMoving() {
    return this._targetLoc != null && this._currentLoc != null;
  }
  set targetId(e) {
    this._targetId = e;
  }
  set targetCategory(e) {
    this._targetCategory = e;
  }
  set targetObjectLoc(e) {
    this._targetObjectLoc.assign(e);
  }
  set limitedLocationX(e) {
    this._limitedLocationX = e;
  }
  set limitedLocationY(e) {
    this._limitedLocationY = e;
  }
  set centeredLocX(e) {
    this._centeredLocX = e;
  }
  set centeredLocY(e) {
    this._centeredLocY = e;
  }
  set screenWd(e) {
    this._screenWd = e;
  }
  set screenHt(e) {
    this._screenHt = e;
  }
  set roomWd(e) {
    this._roomWd = e;
  }
  set roomHt(e) {
    this._roomHt = e;
  }
  set geometryUpdateId(e) {
    this._geometryUpdateId = e;
  }
  set scale(e) {
    if (this._scale !== e) {
      this._scale = e;
      this._scaleChanged = true;
    }
  }
  set target(e) {
    if (this._targetLoc == null) {
      this._targetLoc = new Vector3d();
    }
    if (
      (this._targetLoc.x !== e.x || this._targetLoc.y !== e.y || this._targetLoc.z !== e.z) &&
      (this._targetLoc.assign(e), this._currentLoc != null)
    ) {
      let t = Vector3d.dif(this._targetLoc, this._currentLoc);
      this._moveDistance = t?.length ?? 0;
      this._maintainPreviousMoveSpeed = true;
    }
  }
  dispose() {
    this._targetLoc = null;
    this._currentLoc = null;
  }
  initializeLocation(e) {
    if (this._currentLoc == null) {
      this._currentLoc = new Vector3d();
      this._currentLoc.assign(e);
    }
  }
  resetLocation(e) {
    if (this._currentLoc == null) {
      this._currentLoc = new Vector3d();
    }
    this._currentLoc.assign(e);
  }
  update(e, t) {
    if (this._followDuration > 0 && this._targetLoc != null && this._currentLoc != null) {
      if (this._scaleChanged) {
        this._scaleChanged = false;
        this._currentLoc = this._targetLoc;
        this._targetLoc = null;
        return;
      }
      let r = Vector3d.dif(this._targetLoc, this._currentLoc);
      if (r == null) return;
      if (r.length > this._moveDistance) {
        this._moveDistance = r.length;
      }
      if (r.length <= t) {
        this._currentLoc = this._targetLoc;
        this._targetLoc = null;
        this._previousMoveSpeed = 0;
      } else {
        let a = Math.sin((Math.PI * r.length) / this._moveDistance);
        let s = t * 0.5;
        let o = this._moveDistance / RoomCamera.MOVE_SPEED_DENOMINATOR;
        let d = s + (o - s) * a;
        if (this._maintainPreviousMoveSpeed) {
          if (d < this._previousMoveSpeed) {
            d = this._previousMoveSpeed;
            if (d > r.length) {
              d = r.length;
            }
          } else {
            this._maintainPreviousMoveSpeed = false;
          }
        }
        this._previousMoveSpeed = d;
        r.div(r.length);
        r.mul(d);
        this._currentLoc = Vector3d.sum(this._currentLoc, r);
      }
    }
  }
  reset() {
    this._geometryUpdateId = -1;
  }
  activateFollowing(e) {
    this._followDuration = e;
  }
};
