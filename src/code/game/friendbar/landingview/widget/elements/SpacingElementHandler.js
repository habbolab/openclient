var SpacingElementHandler = class {
  static {
    __name(this, "SpacingElementHandler");
  }
  initialize(e, t, r, a) {
    if (r.length > 1) {
      t.height = Number.parseInt(r[1]);
    }
  }
  refresh() {}
};
