var knownFigurePartTypes = new Set([
  AvatarFigurePartType.HEAD,
  AvatarFigurePartType.HAIR,
  AvatarFigurePartType.HEAD_ACCESSORY,
  AvatarFigurePartType.HEAD_ACCESSORY_EXTRA,
  AvatarFigurePartType.EYE_ACCESSORY,
  AvatarFigurePartType.FACE_ACCESSORY,
  AvatarFigurePartType.CHEST,
  AvatarFigurePartType.COAT_CHEST,
  AvatarFigurePartType.CHEST_ACCESSORY,
  AvatarFigurePartType.CHEST_PRINT,
  AvatarFigurePartType.LEGS,
  AvatarFigurePartType.SHOES,
  AvatarFigurePartType.WAIST_ACCESSORY,
  AvatarFigurePartType.MISC,
  AvatarFigurePartType.PET,
]);
var FigureDataContainer = class FigureDataContainer {
  static {
    __name(this, "FigureDataContainer");
  }
  static ACTION = "std";
  static DEFAULT_FRAME = "0";
  static FEMALE = "F";
  static MALE = "M";
  static SCALE = "h";
  static UNISEX = "U";
  _data = new Map();
  _colors = new Map();
  _gender = FigureDataContainer.MALE;
  _disposed = false;
  _avatarEffectType = -1;
  loadAvatarData(figureString, gender) {
    this._data = new Map();
    this._colors = new Map();
    this._gender = gender;
    this._disposed = false;
    this._avatarEffectType = -1;
    this.parseFigureString(figureString);
  }
  dispose() {
    this._data.clear();
    this._colors.clear();
    this._disposed = true;
  }
  get disposed() {
    return this._disposed;
  }
  hasFigurePartType(partType) {
    return this._data.has(partType);
  }
  getPartSetId(partType) {
    return this._data.get(partType) ?? -1;
  }
  getColourIds(partType) {
    return this._colors.get(partType) ?? [];
  }
  getFigureString() {
    let parts = [];
    for (let [partType, partSetId] of this._data) {
      let colourIds = this._colors.get(partType);
      let part = `${partType}-${partSetId}`;
      if (colourIds != null) for (let colourId of colourIds) part += `-${colourId}`;
      parts.push(part);
    }
    return parts.join(".");
  }
  savePartData(partType, partSetId, colourIds, notify = false) {
    this.savePartSetId(partType, partSetId, notify);
    this.savePartSetColourId(partType, colourIds, notify);
  }
  savePartSetColourId(partType, colourIds, notify = true) {
    if (knownFigurePartTypes.has(partType)) {
      this._colors.set(partType, colourIds);
      return;
    }
  }
  getFigureStringWithFace(faceId) {
    let HEAD = AvatarFigurePartType.HEAD;
    let colourIds = this._colors.get(HEAD);
    if (colourIds == null) return "";
    let partSetId = this._data.get(HEAD) ?? -1;
    if (HEAD === AvatarFigurePartType.HEAD) {
      partSetId = faceId;
    }
    let part = `${HEAD}-${partSetId}`;
    if (partSetId >= 0) for (let colourId of colourIds) part += `-${colourId}`;
    return part;
  }
  get gender() {
    return this._gender;
  }
  parseFigureString(figureString) {
    if (figureString != null)
      for (let part of figureString.split(".")) {
        let fields = part.split("-");
        if (fields.length <= 0) continue;
        let partType = String(fields[0] ?? "");
        let partSetId = Number.parseInt(fields[1] ?? "-1", 10);
        let colourIds = [];
        for (let i = 2; i < fields.length; i++) {
          let colourId = Number.parseInt(fields[i] ?? "0", 10);
          if (!Number.isNaN(colourId)) {
            colourIds.push(colourId);
          }
        }
        if (colourIds.length === 0) {
          colourIds.push(0);
        }
        this.savePartSetId(partType, Number.isNaN(partSetId) ? -1 : partSetId, false);
        this.savePartSetColourId(partType, colourIds, false);
      }
  }
  savePartSetId(partType, partSetId, notify = true) {
    if (knownFigurePartTypes.has(partType)) {
      if (partSetId >= 0) {
        this._data.set(partType, partSetId);
      } else {
        this._data.delete(partType);
      }
      return;
    }
  }
};
