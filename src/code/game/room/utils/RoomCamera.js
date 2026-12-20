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
  set targetId(targetId) {
    this._targetId = targetId;
  }
  set targetCategory(targetCategory) {
    this._targetCategory = targetCategory;
  }
  set targetObjectLoc(vector3d) {
    this._targetObjectLoc.assign(vector3d);
  }
  set limitedLocationX(limitedLocationX) {
    this._limitedLocationX = limitedLocationX;
  }
  set limitedLocationY(limitedLocationY) {
    this._limitedLocationY = limitedLocationY;
  }
  set centeredLocX(centeredLocX) {
    this._centeredLocX = centeredLocX;
  }
  set centeredLocY(centeredLocY) {
    this._centeredLocY = centeredLocY;
  }
  set screenWd(screenWd) {
    this._screenWd = screenWd;
  }
  set screenHt(screenHt) {
    this._screenHt = screenHt;
  }
  set roomWd(roomWd) {
    this._roomWd = roomWd;
  }
  set roomHt(roomHt) {
    this._roomHt = roomHt;
  }
  set geometryUpdateId(geometryUpdateId) {
    this._geometryUpdateId = geometryUpdateId;
  }
  set scale(scale) {
    if (this._scale !== scale) {
      this._scale = scale;
      this._scaleChanged = true;
    }
  }
  set target(vector3d) {
    if (this._targetLoc == null) {
      this._targetLoc = new Vector3d();
    }
    if (
      (this._targetLoc.x !== vector3d.x || this._targetLoc.y !== vector3d.y || this._targetLoc.z !== vector3d.z) &&
      (this._targetLoc.assign(vector3d), this._currentLoc != null)
    ) {
      let difference = Vector3d.dif(this._targetLoc, this._currentLoc);
      this._moveDistance = difference?.length ?? 0;
      this._maintainPreviousMoveSpeed = true;
    }
  }
  dispose() {
    this._targetLoc = null;
    this._currentLoc = null;
  }
  initializeLocation(vector3d) {
    if (this._currentLoc == null) {
      this._currentLoc = new Vector3d();
      this._currentLoc.assign(vector3d);
    }
  }
  resetLocation(vector3d) {
    if (this._currentLoc == null) {
      this._currentLoc = new Vector3d();
    }
    this._currentLoc.assign(vector3d);
  }
  update(delta, snapDistance) {
    if (this._followDuration > 0 && this._targetLoc != null && this._currentLoc != null) {
      if (this._scaleChanged) {
        this._scaleChanged = false;
        this._currentLoc = this._targetLoc;
        this._targetLoc = null;
        return;
      }
      let difference = Vector3d.dif(this._targetLoc, this._currentLoc);
      if (difference == null) return;
      if (difference.length > this._moveDistance) {
        this._moveDistance = difference.length;
      }
      if (difference.length <= snapDistance) {
        this._currentLoc = this._targetLoc;
        this._targetLoc = null;
        this._previousMoveSpeed = 0;
      } else {
        let easing = Math.sin((Math.PI * difference.length) / this._moveDistance);
        let minSpeed = snapDistance * 0.5;
        let maxSpeed = this._moveDistance / RoomCamera.MOVE_SPEED_DENOMINATOR;
        let moveSpeed = minSpeed + (maxSpeed - minSpeed) * easing;
        if (this._maintainPreviousMoveSpeed) {
          if (moveSpeed < this._previousMoveSpeed) {
            moveSpeed = this._previousMoveSpeed;
            if (moveSpeed > difference.length) {
              moveSpeed = difference.length;
            }
          } else {
            this._maintainPreviousMoveSpeed = false;
          }
        }
        this._previousMoveSpeed = moveSpeed;
        difference.div(difference.length);
        difference.mul(moveSpeed);
        this._currentLoc = Vector3d.sum(this._currentLoc, difference);
      }
    }
  }
  reset() {
    this._geometryUpdateId = -1;
  }
  activateFollowing(followDuration) {
    this._followDuration = followDuration;
  }
};
