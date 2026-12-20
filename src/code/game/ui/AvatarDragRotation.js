var AvatarDragRotation = class AvatarDragRotation {
  constructor(mixStartPosition, dragRotationStartTime, startDirection, startHeadDirection) {
    this._mixStartPosition = mixStartPosition;
    this._dragRotationStartTime = dragRotationStartTime;
    this._startDirection = startDirection;
    this._startHeadDirection = startHeadDirection;
  }
  static {
    __name(this, "AvatarDragRotation");
  }
  static MIN_HOLD_TIME_MS = 250;
  static DRAG_THRESHOLD = 4;
  static PIXELS_PER_DIRECTION_STEP = 50;
  _anchor = null;
  _direction = null;
  _isDefaultPrevented = false;
  get direction() {
    return this._direction;
  }
  get cancelled() {
    return this._isDefaultPrevented;
  }
  move(anchor, timestamp) {
    if (this._anchor == null) {
      if (
        !(
          Math.hypot(anchor.x - this._mixStartPosition.x, anchor.y - this._mixStartPosition.y) >=
          AvatarDragRotation.DRAG_THRESHOLD
        )
      )
        return null;
      if (timestamp - this._dragRotationStartTime < AvatarDragRotation.MIN_HOLD_TIME_MS) {
        this._isDefaultPrevented = true;
        return null;
      }
      this._anchor = anchor;
    }
    let deltaX = anchor.x - this._anchor.x;
    let deltaY = anchor.y - this._anchor.y;
    let signedDistance = Math.hypot(deltaX, deltaY) * (deltaX < 0 ? -1 : 1);
    let steps = Math.floor(signedDistance / AvatarDragRotation.PIXELS_PER_DIRECTION_STEP);
    this._direction = (((Math.round(this._startDirection / 45) + steps) % 8) + 8) % 8;
    return this._direction;
  }
};
