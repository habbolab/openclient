var InventoryEffectsModel = class InventoryEffectsModel {
  constructor(e, t, r, a, s) {
    this._controller = e;
    this._communication = r;
    this._assets = a;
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
    let r = this.getEffect(e.type);
    if (r != null) r.amountInInventory++;
    else {
      let s = this._assets?.getAssetByName(`fx_icon_${e.type}_png`)?.content;
      if (s != null) {
        e.iconImage = s;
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
    let t = this.getEffect(e);
    if (t != null) {
      this.stopUsingAllEffects(false, false);
      t.isActive = true;
      t.isInUse = true;
      this.refreshViews();
    }
  }
  useEffect(e) {
    this.stopUsingAllEffects(false, false, true);
    let t = this.getEffect(e);
    if (t != null) {
      if (!t.isActive) {
        this.requestEffectActivated(t.type);
      }
      if (!t.isInUse) {
        t.isInUse = true;
        this._controller?.communication?.connection.send(new AvatarEffectSelectedComposer(e));
        this._lastActivatedEffect = e;
        this.refreshViews();
      }
    }
  }
  stopUsingEffect(e, t = false) {
    let r = this.getEffect(e);
    if (r != null && r.isInUse) {
      r.isInUse = false;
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
    let t = this.getEffect(e);
    if (t != null) {
      if (t.isSelected) {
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
    let t = this.getEffect(e);
    if (t != null) {
      this.setAllEffectsDeselected(false);
      t.isSelected = true;
      this.refreshViews();
    }
  }
  setEffectDeselected(e) {
    let t = this.getEffect(e);
    if (t != null) {
      t.isSelected = false;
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
    let t = this.getEffect(e);
    if (t != null) {
      if (t.amountInInventory > 1) {
        t.setOneEffectExpired();
        this.refreshViews();
      } else {
        this.removeEffect(t.type);
      }
    }
  }
  getItemInIndex(e, t = InventoryEffectsModel.FILTER_NONE) {
    let r = this.getEffects(t);
    return e < 0 || e >= r.length ? null : (r[e] ?? null);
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
    let t = this._effects.findIndex((r) => r.type === e);
    if (t >= 0) {
      this._effects.splice(t, 1);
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
