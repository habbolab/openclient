var ImageElementHandler = class {
  static {
    __name(this, "ImageElementHandler");
  }
  initialize(e, t, r, a) {
    let s = t;
    s.assetUri = r[1] ?? "";
    if (r.length > 2) {
      s.x = Number.parseInt(r[2]);
    }
    if (r.length > 3) {
      s.y = Number.parseInt(r[3]);
    }
  }
  refresh() {}
};
