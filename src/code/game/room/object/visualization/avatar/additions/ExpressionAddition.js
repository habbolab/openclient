var ExpressionAddition = class {
  constructor(e, t, r) {
    this.id = e;
    this.type = t;
    this.avatar = r;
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
  update(e, t) {}
  animate(e) {
    return false;
  }
};
