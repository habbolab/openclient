var WindowPrototypeCache = class {
  static {
    __name(this, "WindowPrototypeCache");
  }
  static _cache = new SingleWriteMap();
  static get(e, t, r, a, s, o, d, c, f, l, b) {
    let _ = (t << 16) | r;
    let u = this._cache.getValue(_) ?? null;
    return u == null || ((u = u.clone()), u == null)
      ? null
      : ((u.id = b),
        (u.tags = l),
        (u.name = e),
        u.setParamFlag(a, true),
        (u.properties = f),
        u.setRectangle(o.x, o.y, o.width, o.height),
        (u.parent = d),
        (u.procedure = c),
        u);
  }
  static set(e, t) {}
};
