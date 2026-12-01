var StackedAdditionEntry = class {
  constructor(e, t, r = 0, a = 0, s = "", o = 0) {
    this.addition = e;
    this.layer = t;
    this.createdAt = r;
    this.configId = a;
    this.variableId = s;
    this.stackOrder = o;
    this.stackOrder |= 0;
    this.variableId = s ?? "";
  }
  static {
    __name(this, "StackedAdditionEntry");
  }
  sprite = new RoomObjectSprite();
  y = new VariableFxAnimatedScalar(0.003, 0.35, 0.01, 0.004);
  contributesToLayout = true;
  _initialized = false;
  _targetY = 0;
  setTarget(e, t) {
    if (!this._initialized) {
      this.y.snapTo(e, t);
      this._targetY = e;
      this._initialized = true;
      return true;
    }
    if (this._targetY === e) return false;
    let r = this.y.value;
    this._targetY = e;
    this.y.setTarget(e, t);
    return this.y.value !== r;
  }
  needsAnimationTick(e) {
    return this._initialized && this.y.needsUpdate(e, 1);
  }
  freezePosition(e) {
    let t = this.y.update(e);
    this.y.snapTo(this.y.value, e);
    this._targetY = this.y.value;
    return t;
  }
  dispose() {
    if (this.addition != null) {
      this.addition.dispose();
      this.addition = null;
    }
    if (this.sprite != null) {
      this.sprite.dispose();
      this.sprite = null;
    }
  }
};
