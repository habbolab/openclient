var Dispose = class extends Motion {
  static {
    __name(this, "Dispose");
  }
  constructor(e) {
    super(e);
  }
  tick(e) {
    super.tick(e);
    if (this.target && !this.target.disposed) {
      this.target.dispose();
      this.target = null;
    }
  }
};
