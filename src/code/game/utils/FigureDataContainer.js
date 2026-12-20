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
  loadAvatarData(e, gender) {
    this._data = new Map();
    this._colors = new Map();
    this._gender = gender;
    this._disposed = false;
    this._avatarEffectType = -1;
    this.parseFigureString(e);
  }
  dispose() {
    this._data.clear();
    this._colors.clear();
    this._disposed = true;
  }
  get disposed() {
    return this._disposed;
  }
  hasFigurePartType(e) {
    return this._data.has(e);
  }
  getPartSetId(e) {
    return this._data.get(e) ?? -1;
  }
  getColourIds(e) {
    return this._colors.get(e) ?? [];
  }
  getFigureString() {
    let e = [];
    for (let [t, r] of this._data) {
      let a = this._colors.get(t);
      let s = `${t}-${r}`;
      if (a != null) for (let o of a) s += `-${o}`;
      e.push(s);
    }
    return e.join(".");
  }
  savePartData(e, t, r, a = false) {
    this.savePartSetId(e, t, a);
    this.savePartSetColourId(e, r, a);
  }
  savePartSetColourId(e, t, r = true) {
    if (knownFigurePartTypes.has(e)) {
      this._colors.set(e, t);
      return;
    }
  }
  getFigureStringWithFace(e) {
    let HEAD = AvatarFigurePartType.HEAD;
    let r = this._colors.get(HEAD);
    if (r == null) return "";
    let a = this._data.get(HEAD) ?? -1;
    if (HEAD === AvatarFigurePartType.HEAD) {
      a = e;
    }
    let s = `${HEAD}-${a}`;
    if (a >= 0) for (let o of r) s += `-${o}`;
    return s;
  }
  get gender() {
    return this._gender;
  }
  parseFigureString(e) {
    if (e != null)
      for (let t of e.split(".")) {
        let r = t.split("-");
        if (r.length <= 0) continue;
        let a = String(r[0] ?? "");
        let s = Number.parseInt(r[1] ?? "-1", 10);
        let o = [];
        for (let i = 2; i < r.length; i++) {
          let c = Number.parseInt(r[i] ?? "0", 10);
          if (!Number.isNaN(c)) {
            o.push(c);
          }
        }
        if (o.length === 0) {
          o.push(0);
        }
        this.savePartSetId(a, Number.isNaN(s) ? -1 : s, false);
        this.savePartSetColourId(a, o, false);
      }
  }
  savePartSetId(e, t, r = true) {
    if (knownFigurePartTypes.has(e)) {
      if (t >= 0) {
        this._data.set(e, t);
      } else {
        this._data.delete(e);
      }
      return;
    }
  }
};
