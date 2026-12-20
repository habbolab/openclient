var EffectListProxy = class {
  constructor(model, filter) {
    this._model = model;
    this._filter = filter;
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
