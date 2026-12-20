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
  getPetImage(typeId, paletteId, colorHex, direction = 3, s = false, size = 32, d = null) {
    if (this._roomEngine == null || typeId < 0 || paletteId < 0) return null;
    let color = Number.parseInt(colorHex, 16);
    return (
      this._roomEngine.getPetImage(typeId, paletteId, color, new Vector3d(45 * direction), size, null, s, 0, null, d)
        ?.data ?? null
    );
  }
};
