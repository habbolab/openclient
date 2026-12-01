var TypeCast = class {
  static {
    __name(this, "TypeCast");
  }
  static as({ value: e, classType: t = null, guard: r = null }) {
    return (t == null && r == null) || (t != null && !(e instanceof t)) || (r != null && !r(e)) ? null : e;
  }
};
