var StackedAdditions = class StackedAdditions {
  constructor(e, avatar) {
    this._id = e;
    this._avatar = avatar;
  }
  static {
    __name(this, "StackedAdditions");
  }
  static LAYER_VARIABLE_FX = 0;
  static LAYER_HABBICON = 100;
  static ROOM_LARGE_STACK_BOTTOM_Y = -86;
  static ROOM_SMALL_STACK_BOTTOM_Y = -45;
  _stack = new StackedAdditionStack();
  _habbicon = null;
  _scale = 64;
  _disposed = false;
  get id() {
    return this._id;
  }
  get habbicon() {
    return this._habbicon;
  }
  get isEmpty() {
    return this._stack.isEmpty;
  }
  get disposed() {
    return this._disposed;
  }
  get stack() {
    return this._stack;
  }
  setHabbicon(habbicon) {
    this.clearHabbicon();
    this._habbicon = habbicon;
    this.addStackedAddition(habbicon, StackedAdditions.LAYER_HABBICON);
  }
  clearHabbicon() {
    if (this._habbicon != null) {
      this.removeStackedAddition(this._habbicon.id);
      this._habbicon = null;
    }
  }
  addStackedAddition(stackedAvatarAddition, t, r = 0, a = 0, s = "") {
    this._stack.add(stackedAvatarAddition, t, r, a, s);
  }
  removeStackedAddition(e) {
    if (this._habbicon?.id === e) {
      this._habbicon = null;
    }
    this._stack.remove(e);
  }
  getStackedAddition(e) {
    return this._stack.get(e);
  }
  getVariableFxAddition(e, t) {
    for (let r of this._stack.getAdditions())
      if (r instanceof VariableFxStackAddition && r.configId === e && r.variableId === t) return r;
    return null;
  }
  getVariableFxAdditions() {
    return this._stack.getAdditions().filter((e) => e instanceof VariableFxStackAddition);
  }
  update(roomObjectSprite, scale) {
    this._scale = scale;
    this._stack.update(roomObjectSprite, scale, this.resolveStackBottomY());
  }
  animate(roomObjectSprite) {
    let t = this._stack.animate(roomObjectSprite, this.resolveStackBottomY());
    if (this._habbicon != null && this._stack.get(this._habbicon.id) == null) {
      this._habbicon = null;
    }
    return t;
  }
  dispose() {
    this._stack.dispose();
    this._habbicon = null;
    this._avatar = null;
    this._disposed = true;
  }
  resolveStackBottomY() {
    let e = this._scale < 48 ? 32 : 64;
    let t = this._scale < 48 ? StackedAdditions.ROOM_SMALL_STACK_BOTTOM_Y : StackedAdditions.ROOM_LARGE_STACK_BOTTOM_Y;
    if (this._avatar.posture === "sit") {
      t += e / 2;
    } else {
      if (this._avatar.posture === "lay") {
        t += e;
      }
    }
    return t;
  }
};
