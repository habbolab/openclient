var FigureData = class FigureData {
  static {
    __name(this, "FigureData");
  }
  static MALE = "M";
  static FEMALE = "F";
  static UNISEX = "U";
  static SCALE = "h";
  static ACTION = "std";
  static DEFAULT_FRAME = "0";
  _avatarEditor;
  _view;
  _data = new Map();
  _colors = new Map();
  _gender = FigureData.MALE;
  _previewerDisposed = false;
  _direction = 4;
  _avatarEffectType = -1;
  constructor(avatarEditor) {
    this._direction = FigureDataView.PREVIEW_AVATAR_DIRECTION;
    this._avatarEditor = avatarEditor;
    this._view = new FigureDataView(this);
  }
  loadAvatarData(figureString, gender) {
    this._data = new Map();
    this._colors = new Map();
    this._gender = gender;
    this.parseFigureString(figureString);
    this.updateView();
  }
  dispose() {
    this._avatarEditor = null;
    this._view = null;
    this._data.clear();
    this._colors.clear();
    this._previewerDisposed = true;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  getPartSetId(partType) {
    return this._data.get(partType) ?? -1;
  }
  getColourIds(partType) {
    return this._colors.get(partType) ?? [this._avatarEditor?.getDefaultColour(partType) ?? 0];
  }
  getFigureString() {
    let parts = [];
    for (let [partType, partSetId] of this._data.entries()) {
      let colourIds = this._colors.get(partType) ?? [];
      let partString = `${partType}-${partSetId}`;
      for (let colourId of colourIds) partString += `-${colourId}`;
      parts.push(partString);
    }
    return parts.join(".");
  }
  savePartData(partType, partSetId, colourIds, shouldUpdate = false) {
    this.savePartSetId(partType, partSetId, shouldUpdate);
    this.savePartSetColourId(partType, colourIds, shouldUpdate);
  }
  savePartSetColourId(partType, colourIds, shouldUpdate = true) {
    switch (partType) {
      case AvatarFigurePartType.HEAD:
      case AvatarFigurePartType.HAIR:
      case AvatarFigurePartType.HEAD_ACCESSORY:
      case AvatarFigurePartType.HEAD_ACCESSORY_EXTRA:
      case AvatarFigurePartType.EYE_ACCESSORY:
      case AvatarFigurePartType.FACE_ACCESSORY:
      case AvatarFigurePartType.CHEST:
      case AvatarFigurePartType.COAT_CHEST:
      case AvatarFigurePartType.CHEST_ACCESSORY:
      case AvatarFigurePartType.CHEST_PRINT:
      case AvatarFigurePartType.LEGS:
      case AvatarFigurePartType.SHOES:
      case AvatarFigurePartType.WAIST_ACCESSORY:
      case AvatarFigurePartType.MISC:
      case AvatarFigurePartType.PET:
        this._colors.set(partType, colourIds);
        break;
      default:
        break;
    }
    if (shouldUpdate) {
      this.updateView();
    }
  }
  getFigureStringWithFace(faceSetId) {
    let partTypes = [AvatarFigurePartType.HEAD];
    let parts = [];
    for (let partType of partTypes) {
      let colourIds = this._colors.get(partType) ?? null;
      if (colourIds == null) continue;
      let partSetId = this._data.get(partType) ?? -1;
      if (partType === AvatarFigurePartType.HEAD) {
        partSetId = faceSetId;
      }
      let partString = `${partType}-${partSetId}`;
      if (partSetId >= 0) for (let colourId of colourIds) partString += `-${colourId}`;
      parts.push(partString);
    }
    return parts.join(".");
  }
  updateView() {
    this._view?.update(this.getFigureString(), this._avatarEffectType, this._direction);
  }
  get view() {
    if (this._view == null) throw new Error("Figure data view is not available.");
    return this._view;
  }
  get gender() {
    return this._gender;
  }
  avatarImageReady(figureString) {
    this.updateView();
  }
  set avatarEffectType(avatarEffectType) {
    this._avatarEffectType = avatarEffectType;
  }
  get avatarEffectType() {
    return this._avatarEffectType;
  }
  get avatarEditor() {
    if (this._avatarEditor == null) throw new Error("Avatar editor is not available.");
    return this._avatarEditor;
  }
  get direction() {
    return this._direction;
  }
  set direction(direction) {
    this._direction = direction;
    this.updateView();
  }
  parseFigureString(figureString) {
    if (figureString != null)
      for (let partString of figureString.split(".")) {
        let segments = partString.split("-");
        if (segments.length > 1) {
          let partType = segments[0];
          let partSetId = Number.parseInt(segments[1], 10);
          let colourIds = segments.slice(2).map((digits) => Number.parseInt(digits, 10));
          if (colourIds.length === 0) {
            colourIds.push(0);
          }
          this.savePartSetId(partType, partSetId, false);
          this.savePartSetColourId(partType, colourIds, false);
        }
      }
  }
  savePartSetId(partType, partSetId, shouldUpdate = true) {
    switch (partType) {
      case AvatarFigurePartType.HEAD:
      case AvatarFigurePartType.HAIR:
      case AvatarFigurePartType.HEAD_ACCESSORY:
      case AvatarFigurePartType.HEAD_ACCESSORY_EXTRA:
      case AvatarFigurePartType.EYE_ACCESSORY:
      case AvatarFigurePartType.FACE_ACCESSORY:
      case AvatarFigurePartType.CHEST:
      case AvatarFigurePartType.COAT_CHEST:
      case AvatarFigurePartType.CHEST_ACCESSORY:
      case AvatarFigurePartType.CHEST_PRINT:
      case AvatarFigurePartType.LEGS:
      case AvatarFigurePartType.SHOES:
      case AvatarFigurePartType.WAIST_ACCESSORY:
      case AvatarFigurePartType.MISC:
      case AvatarFigurePartType.PET:
        if (partSetId >= 0) {
          this._data.set(partType, partSetId);
        } else {
          this._data.delete(partType);
        }
        break;
      default:
        break;
    }
    if (shouldUpdate) {
      this.updateView();
    }
  }
};
