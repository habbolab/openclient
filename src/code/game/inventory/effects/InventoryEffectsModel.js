var InventoryEffectsModel = class InventoryEffectsModel {
  constructor(controller, t, communication, assets, s) {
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
  categorySwitch(e) {}
  addEffect(e, t = true) {
    let effect = this.getEffect(e.type);
    if (effect != null) effect.amountInInventory++;
    else {
      let content = this._assets?.getAssetByName(`fx_icon_${e.type}_png`)?.content;
      if (content != null) {
        e.iconImage = content;
      }
      this._effects.push(e);
    }
    if (t) {
      this.refreshViews();
    }
  }
  refreshViews() {
    if (this._view != null) {
      this._view.updateListViews();
      this._view.updateActionView();
    }
  }
  requestEffectActivated(e) {
    this._controller?.communication?.connection.send(new AvatarEffectActivatedComposer(e));
  }
  setEffectActivated(e) {
    let effect = this.getEffect(e);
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
  stopUsingEffect(e, t = false) {
    let effect = this.getEffect(e);
    if (effect != null && effect.isInUse) {
      effect.isInUse = false;
      if (t) {
        this._controller?.communication?.connection.send(new AvatarEffectSelectedComposer(-1));
        this._lastActivatedEffect = -1;
      }
      this.refreshViews();
    }
  }
  stopUsingAllEffects(e = true, t = true, r = false) {
    for (let a of this._effects) a.isInUse = false;
    if (e) {
      this._controller?.communication?.connection.send(new AvatarEffectSelectedComposer(-1));
    }
    if (t) {
      this.refreshViews();
    }
    if (r) {
      this._lastActivatedEffect = -1;
    }
  }
  toggleEffectSelected(e) {
    let effect = this.getEffect(e);
    if (effect != null) {
      if (effect.isSelected) {
        this.setEffectDeselected(e);
      } else {
        this.setEffectSelected(e);
      }
      this.refreshViews();
    }
  }
  getEffectInterface(e) {
    return this.getEffect(e);
  }
  setEffectSelected(e) {
    let effect = this.getEffect(e);
    if (effect != null) {
      this.setAllEffectsDeselected(false);
      effect.isSelected = true;
      this.refreshViews();
    }
  }
  setEffectDeselected(e) {
    let effect = this.getEffect(e);
    if (effect != null) {
      effect.isSelected = false;
      this.refreshViews();
    }
  }
  getSelectedEffect(e = InventoryEffectsModel.FILTER_NONE) {
    return this.getEffects(e).find((t) => t.isSelected) ?? null;
  }
  getEffects(e = InventoryEffectsModel.FILTER_NONE) {
    return this._effects.filter(
      (t) =>
        (t.isActive && e === InventoryEffectsModel.FILTER_INCLUDE_ACTIVE) ||
        (!t.isActive && e === InventoryEffectsModel.FILTER_INCLUDE_INACTIVE) ||
        e === InventoryEffectsModel.FILTER_NONE,
    );
  }
  setEffectExpired(e) {
    this._lastActivatedEffect = -1;
    let effect = this.getEffect(e);
    if (effect != null) {
      if (effect.amountInInventory > 1) {
        effect.setOneEffectExpired();
        this.refreshViews();
      } else {
        this.removeEffect(effect.type);
      }
    }
  }
  getItemInIndex(e, t = InventoryEffectsModel.FILTER_NONE) {
    let effects = this.getEffects(t);
    return e < 0 || e >= effects.length ? null : (effects[e] ?? null);
  }
  getWindowContainer() {
    return this._view?.getWindowContainer() ?? null;
  }
  closingInventoryView() {}
  subCategorySwitch(e) {}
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
  selectItemById(e) {
    this.setEffectSelected(Number.parseInt(e, 10));
  }
  getEffect(e) {
    return this._effects.find((t) => t.type === e) ?? null;
  }
  removeEffect(e) {
    let index = this._effects.findIndex((r) => r.type === e);
    if (index >= 0) {
      this._effects.splice(index, 1);
      this.refreshViews();
    }
  }
  setAllEffectsDeselected(e = true) {
    for (let t of this._effects) t.isSelected = false;
    if (e) {
      this.refreshViews();
    }
  }
};
