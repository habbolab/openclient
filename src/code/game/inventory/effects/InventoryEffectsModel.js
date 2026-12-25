var InventoryEffectsModel = class InventoryEffectsModel {
  constructor(controller, unused, communication, assets, unused2) {
    this._controller = controller;
    this._communication = communication;
    this._assets = assets;
    this._activeEffectsProxy = new EffectListProxy(this, InventoryEffectsModel.FILTER_INCLUDE_ACTIVE);
    this._inactiveEffectsProxy = new EffectListProxy(this, InventoryEffectsModel.FILTER_INCLUDE_INACTIVE);
  }
  static {
    __name(this, "EffectsModel");
  }
  static FILTER_NONE = -1;
  static FILTER_INCLUDE_INACTIVE = 0;
  static FILTER_INCLUDE_ACTIVE = 1;
  _view = null;
  _effects = [];
  _activeEffectsProxy;
  _inactiveEffectsProxy;
  _disposed = false;
  _lastActivatedEffect = -1;
  get disposed() {
    return this._disposed;
  }
  get lastActivatedEffect() {
    return this._lastActivatedEffect;
  }
  dispose() {
    if (!this._disposed) {
      this._controller = null;
      this._view?.dispose();
      this._view = null;
      this._activeEffectsProxy?.dispose();
      this._activeEffectsProxy = null;
      this._inactiveEffectsProxy?.dispose();
      this._inactiveEffectsProxy = null;
      this._effects = [];
      this._assets = null;
      this._communication = null;
      this._disposed = true;
    }
  }
  requestInitialization() {}
  categorySwitch(categoryId) {}
  addEffect(newEffect, refresh = true) {
    let effect = this.getEffect(newEffect.type);
    if (effect != null) effect.amountInInventory++;
    else {
      let content = this._assets?.getAssetByName(`fx_icon_${newEffect.type}_png`)?.content;
      if (content != null) {
        newEffect.iconImage = content;
      }
      this._effects.push(newEffect);
    }
    if (refresh) {
      this.refreshViews();
    }
  }
  refreshViews() {
    if (this._view != null) {
      this._view.updateListViews();
      this._view.updateActionView();
    }
  }
  requestEffectActivated(effectType) {
    this._controller?.communication?.connection.send(new AvatarEffectActivatedComposer(effectType));
  }
  setEffectActivated(effectType) {
    let effect = this.getEffect(effectType);
    if (effect != null) {
      this.stopUsingAllEffects(false, false);
      effect.isActive = true;
      effect.isInUse = true;
      this.refreshViews();
    }
  }
  useEffect(lastActivatedEffect) {
    this.stopUsingAllEffects(false, false, true);
    let effect = this.getEffect(lastActivatedEffect);
    if (effect != null) {
      if (!effect.isActive) {
        this.requestEffectActivated(effect.type);
      }
      if (!effect.isInUse) {
        effect.isInUse = true;
        this._controller?.communication?.connection.send(new AvatarEffectSelectedComposer(lastActivatedEffect));
        this._lastActivatedEffect = lastActivatedEffect;
        this.refreshViews();
      }
    }
  }
  stopUsingEffect(effectType, notifyServer = false) {
    let effect = this.getEffect(effectType);
    if (effect != null && effect.isInUse) {
      effect.isInUse = false;
      if (notifyServer) {
        this._controller?.communication?.connection.send(new AvatarEffectSelectedComposer(-1));
        this._lastActivatedEffect = -1;
      }
      this.refreshViews();
    }
  }
  stopUsingAllEffects(notifyServer = true, refresh = true, resetLastActivated = false) {
    for (let effect of this._effects) effect.isInUse = false;
    if (notifyServer) {
      this._controller?.communication?.connection.send(new AvatarEffectSelectedComposer(-1));
    }
    if (refresh) {
      this.refreshViews();
    }
    if (resetLastActivated) {
      this._lastActivatedEffect = -1;
    }
  }
  toggleEffectSelected(effectType) {
    let effect = this.getEffect(effectType);
    if (effect != null) {
      if (effect.isSelected) {
        this.setEffectDeselected(effectType);
      } else {
        this.setEffectSelected(effectType);
      }
      this.refreshViews();
    }
  }
  getEffectInterface(effectType) {
    return this.getEffect(effectType);
  }
  setEffectSelected(effectType) {
    let effect = this.getEffect(effectType);
    if (effect != null) {
      this.setAllEffectsDeselected(false);
      effect.isSelected = true;
      this.refreshViews();
    }
  }
  setEffectDeselected(effectType) {
    let effect = this.getEffect(effectType);
    if (effect != null) {
      effect.isSelected = false;
      this.refreshViews();
    }
  }
  getSelectedEffect(filter = InventoryEffectsModel.FILTER_NONE) {
    return this.getEffects(filter).find((effect) => effect.isSelected) ?? null;
  }
  getEffects(filter = InventoryEffectsModel.FILTER_NONE) {
    return this._effects.filter(
      (effect) =>
        (effect.isActive && filter === InventoryEffectsModel.FILTER_INCLUDE_ACTIVE) ||
        (!effect.isActive && filter === InventoryEffectsModel.FILTER_INCLUDE_INACTIVE) ||
        filter === InventoryEffectsModel.FILTER_NONE,
    );
  }
  setEffectExpired(effectType) {
    this._lastActivatedEffect = -1;
    let effect = this.getEffect(effectType);
    if (effect != null) {
      if (effect.amountInInventory > 1) {
        effect.setOneEffectExpired();
        this.refreshViews();
      } else {
        this.removeEffect(effect.type);
      }
    }
  }
  getItemInIndex(index, filter = InventoryEffectsModel.FILTER_NONE) {
    let effects = this.getEffects(filter);
    return index < 0 || index >= effects.length ? null : (effects[index] ?? null);
  }
  getWindowContainer() {
    return this._view?.getWindowContainer() ?? null;
  }
  closingInventoryView() {}
  subCategorySwitch(subCategoryId) {}
  reactivateLastEffect() {
    if (this._lastActivatedEffect !== -1) {
      this.useEffect(this._lastActivatedEffect);
    }
  }
  updateView() {
    if (this._view != null && !this._view.disposed) {
      this._view.updateListViews();
      this._view.updateActionView();
    }
  }
  selectItemById(id) {
    this.setEffectSelected(Number.parseInt(id, 10));
  }
  getEffect(effectType) {
    return this._effects.find((effect) => effect.type === effectType) ?? null;
  }
  removeEffect(effectType) {
    let index = this._effects.findIndex((effect) => effect.type === effectType);
    if (index >= 0) {
      this._effects.splice(index, 1);
      this.refreshViews();
    }
  }
  setAllEffectsDeselected(refresh = true) {
    for (let effect of this._effects) effect.isSelected = false;
    if (refresh) {
      this.refreshViews();
    }
  }
};
