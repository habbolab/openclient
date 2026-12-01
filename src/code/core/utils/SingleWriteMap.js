var SingleWriteMap = class extends HabboMap {
  static {
    __name(this, "SingleWriteMap");
  }
  setProperty(e, t) {
    let r = this.normalizeKey(e);
    if (this.hasKey(r))
      throw new Error(`Trying to overwrite value in SingleWriteMap - key: ${String(e)}, value: ${String(t)}`);
    super.setProperty(r, t);
  }
  normalizeKey(e) {
    return e != null && typeof e == "object" && "localName" in e ? e.localName : e;
  }
};
