var SingleWriteMap = class extends HabboMap {
  static {
    __name(this, "SingleWriteMap");
  }
  setProperty(key, value) {
    let normalizedKey = this.normalizeKey(key);
    if (this.hasKey(normalizedKey))
      throw new Error(`Trying to overwrite value in SingleWriteMap - key: ${String(key)}, value: ${String(value)}`);
    super.setProperty(normalizedKey, value);
  }
  normalizeKey(key) {
    return key != null && typeof key == "object" && "localName" in key ? key.localName : key;
  }
};
