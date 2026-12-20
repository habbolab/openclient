var ExpressionAddition = class {
  constructor(id, type, avatar) {
    this.id = id;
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
  update(roomObjectSprite, scale) {}
  animate(roomObjectSprite) {
    return false;
  }
};
