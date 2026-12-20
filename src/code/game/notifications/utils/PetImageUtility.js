var PetImageUtility = class {
  static {
    __name(this, "PetImageUtility");
  }
  _roomEngine;
  constructor(roomEngine) {
    this._roomEngine = roomEngine;
  }
  dispose() {
    this._roomEngine = null;
  }
  getPetImage(e, t, r, a = 3, s = false, o = 32, d = null) {
    if (this._roomEngine == null || e < 0 || t < 0) return null;
    let c = Number.parseInt(r, 16);
    return this._roomEngine.getPetImage(e, t, c, new Vector3d(45 * a), o, null, s, 0, null, d)?.data ?? null;
  }
};
