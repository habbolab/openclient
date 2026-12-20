var StackedAdditions = class StackedAdditions {
  constructor(id, avatar) {
    this._id = id;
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
  addStackedAddition(stackedAvatarAddition, layer, createdAt = 0, configId = 0, variableId = "") {
    this._stack.add(stackedAvatarAddition, layer, createdAt, configId, variableId);
  }
  removeStackedAddition(id) {
    if (this._habbicon?.id === id) {
      this._habbicon = null;
    }
    this._stack.remove(id);
  }
  getStackedAddition(id) {
    return this._stack.get(id);
  }
  getVariableFxAddition(configId, variableId) {
    for (let addition of this._stack.getAdditions())
      if (
        addition instanceof VariableFxStackAddition &&
        addition.configId === configId &&
        addition.variableId === variableId
      )
        return addition;
    return null;
  }
  getVariableFxAdditions() {
    return this._stack.getAdditions().filter((addition) => addition instanceof VariableFxStackAddition);
  }
  update(roomObjectSprite, scale) {
    this._scale = scale;
    this._stack.update(roomObjectSprite, scale, this.resolveStackBottomY());
  }
  animate(roomObjectSprite) {
    let animated = this._stack.animate(roomObjectSprite, this.resolveStackBottomY());
    if (this._habbicon != null && this._stack.get(this._habbicon.id) == null) {
      this._habbicon = null;
    }
    return animated;
  }
  dispose() {
    this._stack.dispose();
    this._habbicon = null;
    this._avatar = null;
    this._disposed = true;
  }
  resolveStackBottomY() {
    let postureOffset = this._scale < 48 ? 32 : 64;
    let stackBottomY =
      this._scale < 48 ? StackedAdditions.ROOM_SMALL_STACK_BOTTOM_Y : StackedAdditions.ROOM_LARGE_STACK_BOTTOM_Y;
    if (this._avatar.posture === "sit") {
      stackBottomY += postureOffset / 2;
    } else {
      if (this._avatar.posture === "lay") {
        stackBottomY += postureOffset;
      }
    }
    return stackBottomY;
  }
};
