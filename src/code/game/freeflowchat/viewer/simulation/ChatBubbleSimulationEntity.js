var ChatBubbleSimulationEntity = class ChatBubbleSimulationEntity {
  static {
    __name(this, "ChatBubbleSimulationEntity");
  }
  static VISUALIZATION_OVERLAP_VERTICAL = 10;
  static X_SMOOTHING = 0.1;
  static COLLISION_RECT_EXTRA_WIDTH = 2500;
  _visualization;
  _x;
  _y;
  _visualRect = new FlashRectangle();
  _collisionRect = null;
  _horizontalImpulse = 0;
  _verticalImpulse = 0;
  _lastScrolledUserPositionX = 0;
  _warpOnNextSync = false;
  _handledCollisions = [];
  _isSpacer = false;
  constructor(visualization, t = false) {
    this._visualization = visualization;
    let overlap = visualization.overlap;
    this._x = visualization.x + (overlap?.x ?? 0);
    this._y = visualization.y + (overlap?.y ?? 0);
    this._visualRect.x = this._x;
    this._visualRect.y = this._y;
    this._visualRect.width = visualization.width - (overlap != null ? overlap.x + overlap.width : 0);
    this._visualRect.height =
      visualization.displayedHeight -
      ChatBubbleSimulationEntity.VISUALIZATION_OVERLAP_VERTICAL -
      (overlap != null ? overlap.y + overlap.height : 0);
    if (visualization.minHeight !== -1) {
      this._visualRect.height = visualization.minHeight;
    }
    if (t) {
      this._collisionRect = new FlashRectangle();
      this._collisionRect.width = this._visualRect.width + 2 * ChatBubbleSimulationEntity.COLLISION_RECT_EXTRA_WIDTH;
      this._collisionRect.height =
        visualization.minHeight !== -1 ? visualization.minHeight : this._visualRect.height / 2;
      this._collisionRect.x = this._visualRect.x - ChatBubbleSimulationEntity.COLLISION_RECT_EXTRA_WIDTH;
      this._collisionRect.y = this._visualRect.y;
    }
    this._lastScrolledUserPositionX = visualization.scrolledUserPositionX;
  }
  dispose() {
    if (this._isSpacer) {
      this._visualization?.dispose();
    } else {
      if (this._visualization != null) {
        this._visualization.readyToRecycle = true;
      }
    }
    this._visualization = null;
    this._collisionRect = null;
    this._handledCollisions = [];
  }
  get y() {
    return this._y;
  }
  set y(e) {
    this._y = e;
    this._visualRect.y = this._y;
    if (this._collisionRect != null) {
      this._collisionRect.y = this._visualRect.y;
    }
  }
  get x() {
    return this._x;
  }
  set x(e) {
    this._x = this._x + (e - this._x) * (1 - ChatBubbleSimulationEntity.X_SMOOTHING);
    this._visualRect.x = this._x;
    if (this._collisionRect != null) {
      this._collisionRect.x = this._visualRect.x - ChatBubbleSimulationEntity.COLLISION_RECT_EXTRA_WIDTH;
    }
  }
  get visualRect() {
    return this._visualRect;
  }
  get wideRect() {
    return this._collisionRect ?? this._visualRect;
  }
  get hasWideRect() {
    return this._collisionRect != null;
  }
  get centerX() {
    return this._x + this._visualRect.width / 2;
  }
  initializePosition(e, t) {
    let overlap = this._visualization?.overlap;
    this._x = e + (overlap?.x ?? 0);
    this._y = t + (overlap?.y ?? 0);
    this._visualRect.x = this._x;
    this._visualRect.y = this._y;
    if (this._collisionRect != null) {
      this._collisionRect.x = this._visualRect.x - ChatBubbleSimulationEntity.COLLISION_RECT_EXTRA_WIDTH;
      this._collisionRect.y = this._visualRect.y;
    }
  }
  addHorizontalImpulse(e) {
    this._horizontalImpulse += e;
  }
  addCollisionHandled(chatBubbleSimulationEntity) {
    this._handledCollisions.push(chatBubbleSimulationEntity);
  }
  hasCollidedWith(chatBubbleSimulationEntity) {
    return this._handledCollisions.includes(chatBubbleSimulationEntity);
  }
  addVerticalImpulse(e) {
    this._verticalImpulse += e;
  }
  applyImpulseForces(e) {
    this.x += this._horizontalImpulse;
    this.y += Math.max(this._verticalImpulse, -e);
  }
  resetSimulationStep() {
    this._horizontalImpulse = 0;
    this._verticalImpulse = 0;
    this._handledCollisions = [];
  }
  syncToVisualization(e = false) {
    if (this._visualization == null) return;
    let overlap = this._visualization.overlap;
    e = e || this._warpOnNextSync;
    this._warpOnNextSync = false;
    let r = Math.trunc(this._x - (overlap?.x ?? 0));
    let a = Math.trunc(this._y - (overlap?.y ?? 0));
    if (e) {
      this._visualization.warpTo(r, a);
    } else {
      this._visualization.moveTo(r, a);
    }
  }
  syncToUserScreenPosition() {
    if (this._visualization == null) return;
    let scrolledUserPositionX = this._visualization.scrolledUserPositionX;
    let t = scrolledUserPositionX - this._lastScrolledUserPositionX;
    if (t !== 0) {
      this._x += t;
      this._visualRect.x += t;
      if (this._collisionRect != null) {
        this._collisionRect.x += t;
      }
      this._lastScrolledUserPositionX = scrolledUserPositionX;
      this._warpOnNextSync = true;
    }
  }
  set fullHeightCollision(e) {
    if (this._collisionRect != null) {
      this._collisionRect.height = e ? this._visualRect.height : this._visualRect.height / 2;
    }
  }
  get visualizationHasHitMargin() {
    return this._visualization?.hasHitDesktopMargin ?? false;
  }
  set readyToRecycle(e) {
    if (this._visualization != null) {
      this._visualization.readyToRecycle = e;
    }
  }
  get readyToRecycle() {
    return this._visualization?.readyToRecycle ?? true;
  }
  get timeStamp() {
    return this._visualization?.timeStamp ?? 0;
  }
  get isSpacer() {
    return this._isSpacer;
  }
  set isSpacer(isSpacer) {
    this._isSpacer = isSpacer;
  }
  intersectsWith(chatBubbleSimulationEntity) {
    return this._collisionRect != null
      ? this._visualRect.intersects(chatBubbleSimulationEntity._visualRect) ||
          this._collisionRect.intersects(chatBubbleSimulationEntity.wideRect)
      : chatBubbleSimulationEntity._collisionRect != null
        ? this._visualRect.intersects(chatBubbleSimulationEntity._visualRect) ||
          this._visualRect.intersects(chatBubbleSimulationEntity._collisionRect)
        : this._visualRect.intersects(chatBubbleSimulationEntity._visualRect);
  }
  visualIntertersectsWith(chatBubbleSimulationEntity) {
    return this._visualRect.intersects(chatBubbleSimulationEntity._visualRect);
  }
};
