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
        this.effects.sort((first, second) => first.priority - second.priority);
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
    set mask(mask) {
      let maskEffect = this._maskEffect;
      if (maskEffect?.mask !== mask) {
        if (maskEffect) {
          this.removeEffect(maskEffect);
          MaskEffectManager.returnMaskEffect(maskEffect);
          this._maskEffect = null;
        }
        if (mask != null) {
          this._maskEffect = MaskEffectManager.getMaskEffect(mask);
          this.addEffect(this._maskEffect);
        }
      }
    },
    get mask() {
      return this._maskEffect?.mask;
    },
    setMask(options) {
      this._maskOptions = { ...this._maskOptions, ...options };
      if (options.mask !== void 0) {
        this.mask = options.mask;
      }
      this._markStructureAsChanged();
    },
    set filters(filters) {
      if (!Array.isArray(filters) && filters) {
        filters = [filters];
      }
      let filterEffect = this._filterEffect || (this._filterEffect = new FilterEffect());
      filters = filters;
      let hasFilters = filters?.length > 0;
      let hadFilters = filterEffect.filters?.length > 0;
      let changed = hasFilters !== hadFilters;
      filters = Array.isArray(filters) ? filters.slice(0) : filters;
      filterEffect.filters = Object.freeze(filters);
      if (changed) {
        if (hasFilters) {
          this.addEffect(filterEffect);
        } else {
          this.removeEffect(filterEffect);
          filterEffect.filters = filters ?? null;
        }
      }
    },
    get filters() {
      return this._filterEffect?.filters;
    },
    set filterArea(filterArea) {
      if (!this._filterEffect) {
        this._filterEffect = new FilterEffect();
      }
      this._filterEffect.filterArea = filterArea;
    },
    get filterArea() {
      return this._filterEffect?.filterArea;
    },
  };
});
