var FurnitureWindowLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureWindowLogic");
  }
  initialize(e) {
    super.initialize(e);
    if (e == null || this.object == null) return;
    let t = e.child("mask");
    if (t.length() === 0) return;
    let [r] = t.toArray();
    if (
      r == null ||
      !(r instanceof Object) ||
      !("attribute" in r) ||
      !XMLValidator.checkRequiredAttributes(r, ["type"])
    )
      return;
    let a = r;
    let s = this.object.getModelController();
    s.setNumber(RoomObjectVariableEnum.FURNITURE_USES_PLANE_MASK, 1, true);
    s.setString(RoomObjectVariableEnum.FURNITURE_PLANE_MASK_TYPE, String(a.attribute("type")), true);
  }
};
