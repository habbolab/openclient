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
      let renderGroup = this.renderGroup || this.parentRenderGroup;
      if (renderGroup) {
        renderGroup.structureDidChange = true;
      }
    },
    addEffect(effect) {
      if (this.effects.indexOf(effect) === -1) {
        this.effects.push(effect);
        this.effects.sort((t, r) => t.priority - r.priority);
        this._markStructureAsChanged();
        this._updateIsSimple();
      }
    },
    removeEffect(effect) {
      let index = this.effects.indexOf(effect);
      if (index !== -1) {
        this.effects.splice(index, 1);
        this._markStructureAsChanged();
        this._updateIsSimple();
      }
    },
    set mask(i) {
      let maskEffect = this._maskEffect;
      if (maskEffect?.mask !== i) {
        if (maskEffect) {
          this.removeEffect(maskEffect);
          MaskEffectManager.returnMaskEffect(maskEffect);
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
      let filterEffect = this._filterEffect || (this._filterEffect = new FilterEffect());
      i = i;
      let t = i?.length > 0;
      let r = filterEffect.filters?.length > 0;
      let a = t !== r;
      i = Array.isArray(i) ? i.slice(0) : i;
      filterEffect.filters = Object.freeze(i);
      if (a) {
        if (t) {
          this.addEffect(filterEffect);
        } else {
          this.removeEffect(filterEffect);
          filterEffect.filters = i ?? null;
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
