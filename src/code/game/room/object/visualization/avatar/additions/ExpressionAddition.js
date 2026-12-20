var ExpressionAddition = class {
  constructor(e, type, avatar) {
    this.id = e;
    this.type = type;
    this.avatar = avatar;
  }
  static {
    __name(this, "ExpressionAddition");
  }
  get disposed() {
    return this.avatar == null;
  }
  dispose() {
    this.avatar = null;
  }
  update(roomObjectSprite, t) {}
  animate(roomObjectSprite) {
    return false;
  }
};
