var FurnitureLabelEntryParser = class {
  static {
    __name(this, "FurnitureLabelEntryParser");
  }
  static parse(wrapper) {
    let t = wrapper.readInteger();
    let r = wrapper.readInteger();
    let a = wrapper.readString();
    if (t === FurnitureLabelData.TYPE_LABEL)
      return new FurnitureLabelData(r, a, t, wrapper.readInteger(), wrapper.readInteger(), wrapper.readBoolean());
    if (t !== FurnitureLabelData.TYPE_REGION) return null;
    let s = wrapper.readString();
    let o = wrapper.readInteger();
    let d = wrapper.readInteger();
    let c = wrapper.readInteger();
    let f = wrapper.readInteger();
    let l = wrapper.readString();
    let b = wrapper.readInteger();
    if (b < 0) return null;
    let _ = [];
    for (let i = 0; i < b; i++)
      _.push(
        new FlashRectangle(wrapper.readInteger(), wrapper.readInteger(), wrapper.readInteger(), wrapper.readInteger()),
      );
    return new FurnitureRegionData(r, a, s, o, d, c, f, l, _);
  }
};
