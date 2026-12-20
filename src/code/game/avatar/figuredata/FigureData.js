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
  loadAvatarData(e, gender) {
    this._data = new Map();
    this._colors = new Map();
    this._gender = gender;
    this.parseFigureString(e);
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
  getPartSetId(e) {
    return this._data.get(e) ?? -1;
  }
  getColourIds(e) {
    return this._colors.get(e) ?? [this._avatarEditor?.getDefaultColour(e) ?? 0];
  }
  getFigureString() {
    let e = [];
    for (let [t, r] of this._data.entries()) {
      let a = this._colors.get(t) ?? [];
      let s = `${t}-${r}`;
      for (let o of a) s += `-${o}`;
      e.push(s);
    }
    return e.join(".");
  }
  savePartData(e, t, r, a = false) {
    this.savePartSetId(e, t, a);
    this.savePartSetColourId(e, r, a);
  }
  savePartSetColourId(e, t, r = true) {
    switch (e) {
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
        this._colors.set(e, t);
        break;
      default:
        break;
    }
    if (r) {
      this.updateView();
    }
  }
  getFigureStringWithFace(e) {
    let t = [AvatarFigurePartType.HEAD];
    let r = [];
    for (let a of t) {
      let s = this._colors.get(a) ?? null;
      if (s == null) continue;
      let o = this._data.get(a) ?? -1;
      if (a === AvatarFigurePartType.HEAD) {
        o = e;
      }
      let d = `${a}-${o}`;
      if (o >= 0) for (let c of s) d += `-${c}`;
      r.push(d);
    }
    return r.join(".");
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
  avatarImageReady(e) {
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
  parseFigureString(e) {
    if (e != null)
      for (let t of e.split(".")) {
        let r = t.split("-");
        if (r.length > 1) {
          let a = r[0];
          let s = Number.parseInt(r[1], 10);
          let o = r.slice(2).map((d) => Number.parseInt(d, 10));
          if (o.length === 0) {
            o.push(0);
          }
          this.savePartSetId(a, s, false);
          this.savePartSetColourId(a, o, false);
        }
      }
  }
  savePartSetId(e, t, r = true) {
    switch (e) {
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
        if (t >= 0) {
          this._data.set(e, t);
        } else {
          this._data.delete(e);
        }
        break;
      default:
        break;
    }
    if (r) {
      this.updateView();
    }
  }
};
