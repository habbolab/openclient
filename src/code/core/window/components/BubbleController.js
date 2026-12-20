var bubbleNullProcedure = __name((...i) => {}, "nullProcedure");
var BubbleController = class extends FrameController {
  static {
    __name(this, "BubbleController");
  }
  static TAG_POINTER_UP_ELEMENT = "_POINTER_UP";
  static TAG_POINTER_DOWN_ELEMENT = "_POINTER_DOWN";
  static TAG_POINTER_LEFT_ELEMENT = "_POINTER_LEFT";
  static TAG_POINTER_RIGHT_ELEMENT = "_POINTER_RIGHT";
  _direction = Direction.DOWN;
  _pointerOffset = 0;
  get _resolvedDirection() {
    return this._direction ?? Direction.DOWN;
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c ?? bubbleNullProcedure, f, l, b, _);
  }
  get direction() {
    return this._resolvedDirection;
  }
  set direction(direction) {
    if (direction !== this._resolvedDirection) {
      let childByName = this.getChildByName(direction);
      if (childByName === null) throw new Error(`Invalid pointer direction: "${direction}"!`);
      let childByName2 = this.getChildByName(this._resolvedDirection);
      if (childByName2 !== null) {
        childByName2.visible = false;
      }
      childByName.visible = true;
      this._direction = direction;
      this.pointerOffset = this._pointerOffset;
    }
  }
  get pointerOffset() {
    return this._pointerOffset ?? 0;
  }
  set pointerOffset(pointerOffset) {
    let resolvedDirection = this._resolvedDirection;
    let childByName = this.getChildByName(resolvedDirection);
    if (childByName === null && this._direction == null) {
      this._direction = resolvedDirection;
      this._pointerOffset = pointerOffset ?? 0;
      return;
    }
    if (childByName === null) throw new Error(`Invalid pointer direction: "${resolvedDirection}"!`);
    if (resolvedDirection === Direction.UP || resolvedDirection === Direction.DOWN) {
      childByName.x = this.width / 2 + pointerOffset;
    } else {
      childByName.y = this.height / 2 + pointerOffset;
    }
    this._pointerOffset = pointerOffset;
  }
  update(windowController, windowEvent) {
    let r = super.update(windowController, windowEvent);
    if (
      (this._pointerOffset ?? 0) !== 0 &&
      windowController === this &&
      windowEvent.type === WindowEvent.WINDOW_EVENT_RESIZED
    ) {
      this.pointerOffset = this._pointerOffset;
    }
    return r;
  }
  get properties() {
    let properties = super.properties;
    properties.push(this.createProperty(PropertyKeys.DIRECTION, this._direction));
    properties.push(this.createProperty(PropertyKeys.POINTER_OFFSET, this._pointerOffset));
    return properties;
  }
  set properties(e) {
    for (let t of e)
      switch (t.key) {
        case PropertyKeys.DIRECTION:
          this.direction = t.value;
          break;
        case PropertyKeys.POINTER_OFFSET:
          this.pointerOffset = t.value;
          break;
      }
    super.properties = e;
  }
};
