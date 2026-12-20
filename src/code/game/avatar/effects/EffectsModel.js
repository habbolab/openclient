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
  selectPart(categoryId, gridIndex) {
    let selectedEffect = null;
    this.setSelectionVisual(categoryId, this._selectedIndex.get(categoryId) ?? -1, false);
    let avatarEffectType = this.controller.figureData.avatarEffectType;
    if (gridIndex === -1 && avatarEffectType !== -1) {
      gridIndex = this._view.getGridIndex(avatarEffectType);
      for (let effect of this.effects)
        if (effect.type === avatarEffectType) {
          selectedEffect = effect;
          selectedEffect.isSelected = true;
          break;
        }
    } else if ((gridIndex === -1 && avatarEffectType === -1) || gridIndex === 0) {
      gridIndex = 0;
      this.controller.setAvatarEffectType(-1);
      this._effectsParamView?.updateView(null);
    } else {
      selectedEffect = this.effects[gridIndex - 1] ?? null;
      if (selectedEffect != null) {
        selectedEffect.isSelected = true;
        this.controller.setAvatarEffectType(selectedEffect.type);
      }
    }
    this._selectedIndex.set(categoryId, gridIndex);
    this.setSelectionVisual(categoryId, gridIndex, true);
    this._effectsParamView?.updateView(selectedEffect);
  }
  setSelectionVisual(categoryId, gridIndex, isSelected) {
    this._view?.updateSelectionVisual(categoryId, gridIndex, isSelected);
  }
};
