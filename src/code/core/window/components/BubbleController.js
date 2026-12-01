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
  set direction(e) {
    if (e !== this._resolvedDirection) {
      let t = this.getChildByName(e);
      if (t === null) throw new Error(`Invalid pointer direction: "${e}"!`);
      let r = this.getChildByName(this._resolvedDirection);
      if (r !== null) {
        r.visible = false;
      }
      t.visible = true;
      this._direction = e;
      this.pointerOffset = this._pointerOffset;
    }
  }
  get pointerOffset() {
    return this._pointerOffset ?? 0;
  }
  set pointerOffset(e) {
    let t = this._resolvedDirection;
    let r = this.getChildByName(t);
    if (r === null && this._direction == null) {
      this._direction = t;
      this._pointerOffset = e ?? 0;
      return;
    }
    if (r === null) throw new Error(`Invalid pointer direction: "${t}"!`);
    if (t === Direction.UP || t === Direction.DOWN) {
      r.x = this.width / 2 + e;
    } else {
      r.y = this.height / 2 + e;
    }
    this._pointerOffset = e;
  }
  update(e, t) {
    let r = super.update(e, t);
    if ((this._pointerOffset ?? 0) !== 0 && e === this && t.type === WindowEvent.WINDOW_EVENT_RESIZED) {
      this.pointerOffset = this._pointerOffset;
    }
    return r;
  }
  get properties() {
    let e = super.properties;
    e.push(this.createProperty(PropertyKeys.DIRECTION, this._direction));
    e.push(this.createProperty(PropertyKeys.POINTER_OFFSET, this._pointerOffset));
    return e;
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
