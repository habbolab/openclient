var FurnitureLabelEntryParser = class {
  static {
    __name(this, "FurnitureLabelEntryParser");
  }
  static parse(e) {
    let t = e.readInteger();
    let r = e.readInteger();
    let a = e.readString();
    if (t === FurnitureLabelData.TYPE_LABEL)
      return new FurnitureLabelData(r, a, t, e.readInteger(), e.readInteger(), e.readBoolean());
    if (t !== FurnitureLabelData.TYPE_REGION) return null;
    let s = e.readString();
    let o = e.readInteger();
    let d = e.readInteger();
    let c = e.readInteger();
    let f = e.readInteger();
    let l = e.readString();
    let b = e.readInteger();
    if (b < 0) return null;
    let _ = [];
    for (let u = 0; u < b; u++)
      _.push(new FlashRectangle(e.readInteger(), e.readInteger(), e.readInteger(), e.readInteger()));
    return new FurnitureRegionData(r, a, s, o, d, c, f, l, _);
  }
};
