var effectsMixin;
var initEffectsMixin = __esm(() => {
  "use strict";

  initFilterEffect();
  initMaskEffectManager();
  effectsMixin = {
    _maskEffect: null,
    _maskOptions: { inverse: false, channel: "red" },
    _filterEffect: null,
    effects: [],
    _markStructureAsChanged() {
      let i = this.renderGroup || this.parentRenderGroup;
      if (i) {
        i.structureDidChange = true;
      }
    },
    addEffect(i) {
      if (this.effects.indexOf(i) === -1) {
        this.effects.push(i);
        this.effects.sort((t, r) => t.priority - r.priority);
        this._markStructureAsChanged();
        this._updateIsSimple();
      }
    },
    removeEffect(i) {
      let e = this.effects.indexOf(i);
      if (e !== -1) {
        this.effects.splice(e, 1);
        this._markStructureAsChanged();
        this._updateIsSimple();
      }
    },
    set mask(i) {
      let e = this._maskEffect;
      if (e?.mask !== i) {
        if (e) {
          this.removeEffect(e);
          MaskEffectManager.returnMaskEffect(e);
          this._maskEffect = null;
        }
        if (i != null) {
          this._maskEffect = MaskEffectManager.getMaskEffect(i);
          this.addEffect(this._maskEffect);
        }
      }
    },
    get mask() {
      return this._maskEffect?.mask;
    },
    setMask(i) {
      this._maskOptions = { ...this._maskOptions, ...i };
      if (i.mask) {
        this.mask = i.mask;
      }
      this._markStructureAsChanged();
    },
    set filters(i) {
      if (!Array.isArray(i) && i) {
        i = [i];
      }
      let e = this._filterEffect || (this._filterEffect = new FilterEffect());
      i = i;
      let t = i?.length > 0;
      let r = e.filters?.length > 0;
      let a = t !== r;
      i = Array.isArray(i) ? i.slice(0) : i;
      e.filters = Object.freeze(i);
      if (a) {
        if (t) {
          this.addEffect(e);
        } else {
          this.removeEffect(e);
          e.filters = i ?? null;
        }
      }
    },
    get filters() {
      return this._filterEffect?.filters;
    },
    set filterArea(i) {
      if (!this._filterEffect) {
        this._filterEffect = new FilterEffect();
      }
      this._filterEffect.filterArea = i;
    },
    get filterArea() {
      return this._filterEffect?.filterArea;
    },
  };
});
