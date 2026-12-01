var BackgroundController = class extends WindowController {
  static {
    __name(this, "BackgroundController");
  }
  get iterator() {
    return new ContainerIterator(this);
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c ?? void 0, f ?? void 0, l ?? void 0, b, _);
    this.background = true;
    this.color = 4294967295;
  }
};
