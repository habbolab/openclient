var EffectsModel = class extends CategoryBaseModel {
  static {
    __name(this, "EffectsModel");
  }
  static GRIDTYPE_EFFECTS = "effects";
  _selectedIndex = new Map();
  _effectsParamView = null;
  constructor(avatarEditor) {
    super(avatarEditor);
  }
  dispose() {
    this._effectsParamView?.dispose();
    this._effectsParamView = null;
    super.dispose();
  }
  init() {
    super.init();
    this._isInitialized = true;
    if (this._view == null) {
      this._view = new EffectsView(this);
      this._effectsParamView = new EffectsParamView(this);
      this._view.init();
    }
  }
  get effects() {
    return this.controller.manager.inventory == null ? [] : this.controller.manager.inventory.getAvatarEffects();
  }
  selectPart(e, t) {
    let r = null;
    this.setSelectionVisual(e, this._selectedIndex.get(e) ?? -1, false);
    let avatarEffectType = this.controller.figureData.avatarEffectType;
    if (t === -1 && avatarEffectType !== -1) {
      t = this._view.getGridIndex(avatarEffectType);
      for (let s of this.effects)
        if (s.type === avatarEffectType) {
          r = s;
          r.isSelected = true;
          break;
        }
    } else if ((t === -1 && avatarEffectType === -1) || t === 0) {
      t = 0;
      this.controller.setAvatarEffectType(-1);
      this._effectsParamView?.updateView(null);
    } else {
      r = this.effects[t - 1] ?? null;
      if (r != null) {
        r.isSelected = true;
        this.controller.setAvatarEffectType(r.type);
      }
    }
    this._selectedIndex.set(e, t);
    this.setSelectionVisual(e, t, true);
    this._effectsParamView?.updateView(r);
  }
  setSelectionVisual(e, t, r) {
    this._view?.updateSelectionVisual(e, t, r);
  }
};
