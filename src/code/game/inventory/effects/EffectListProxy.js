var EffectListProxy = class {
  constructor(e, t) {
    this._model = e;
    this._filter = t;
  }
  static {
    __name(this, "EffectListProxy");
  }
  dispose() {
    this._model = null;
  }
  getDrawableList() {
    return this._model?.getEffects(this._filter) ?? [];
  }
};
