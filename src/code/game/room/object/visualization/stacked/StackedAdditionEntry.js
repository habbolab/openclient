var StackedAdditionEntry = class {
  constructor(addition, layer, r = 0, configId = 0, variableId = "", stackOrder = 0) {
    this.addition = addition;
    this.layer = layer;
    this.createdAt = r;
    this.configId = configId;
    this.variableId = variableId;
    this.stackOrder = stackOrder;
    this.stackOrder |= 0;
    this.variableId = variableId ?? "";
  }
  static {
    __name(this, "StackedAdditionEntry");
  }
  sprite = new RoomObjectSprite();
  y = new VariableFxAnimatedScalar(0.003, 0.35, 0.01, 0.004);
  contributesToLayout = true;
  _initialized = false;
  _targetY = 0;
  setTarget(targetY, t) {
    if (!this._initialized) {
      this.y.snapTo(targetY, t);
      this._targetY = targetY;
      this._initialized = true;
      return true;
    }
    if (this._targetY === targetY) return false;
    let value = this.y.value;
    this._targetY = targetY;
    this.y.setTarget(targetY, t);
    return this.y.value !== value;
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
