var CategoryData = class CategoryData {
  static {
    __name(this, "CategoryData");
  }
  _parts;
  _palettes;
  _selectedPartIndex = -1;
  _paletteIndexes;
  constructor(parts, palettes) {
    this._parts = parts;
    this._palettes = palettes;
    this._paletteIndexes = [];
  }
  dispose() {
    for (let e of this._parts) e.dispose();
    for (let e of this._palettes) for (let t of e) t.dispose();
    this._parts = [];
    this._palettes = [];
    this._selectedPartIndex = -1;
    this._paletteIndexes = [];
  }
  selectPartId(e) {
    for (let i = 0; i < this._parts.length; i++)
      if (this._parts[i].id === e) {
        this.selectPartIndex(i);
        return;
      }
  }
  selectColorIds(e) {
    this._paletteIndexes = new Array(e.length);
    for (let i = 0; i < this._palettes.length; i++) {
      let palette = this.getPalette(i);
      if (palette == null) continue;
      let a = e.length > i ? e[i] : 0;
      if (e.length <= i) {
        a = palette[0]?.partColor?.id ?? 0;
      }
      for (let j = 0; j < palette.length; j++) {
        let o = palette[j];
        let d = o.partColor?.id === a;
        if (d) {
          this._paletteIndexes[i] = j;
        }
        o.isSelected = d;
      }
    }
    this.updatePartColors();
  }
  selectPartIndex(selectedPartIndex) {
    if (this._selectedPartIndex >= 0 && this._selectedPartIndex < this._parts.length) {
      this._parts[this._selectedPartIndex].isSelected = false;
    }
    if (selectedPartIndex >= 0 && selectedPartIndex < this._parts.length) {
      let t = this._parts[selectedPartIndex];
      t.isSelected = true;
      this._selectedPartIndex = selectedPartIndex;
      return t;
    }
    return null;
  }
  selectColorIndex(e, t) {
    let palette = this.getPalette(t);
    if (palette == null || e < 0 || e >= palette.length) return null;
    this.deselectColorIndex(this._paletteIndexes[t], t);
    this._paletteIndexes[t] = e;
    let a = palette[e];
    a.isSelected = true;
    this.updatePartColors();
    return a;
  }
  getCurrentColorIndex(e) {
    return this._paletteIndexes.length <= e ? 0 : this.normalizeIndex(this._paletteIndexes[e]);
  }
  getSelectedColorIds() {
    if (this._paletteIndexes.length === 0 || this._palettes.length === 0) return null;
    let e = this._palettes[0][0]?.partColor?.id ?? 0;
    let t = [];
    for (let i = 0; i < this._paletteIndexes.length; i++) {
      let s = this._palettes[i];
      if (s == null || s.length === 0) continue;
      let o = s[this._paletteIndexes[i]];
      t.push(o?.partColor?.id ?? e);
    }
    let currentPart = this.getCurrentPart();
    return currentPart == null ? null : t.slice(0, Math.max(currentPart.colorLayerCount, 1));
  }
  getSelectedColor(e) {
    let palette = this.getPalette(e);
    let currentColorIndex = this.getCurrentColorIndex(e);
    return palette != null && currentColorIndex >= 0 && currentColorIndex < palette.length
      ? palette[currentColorIndex]
      : null;
  }
  getCurrentColorId(e) {
    return this.getSelectedColor(e)?.partColor?.id ?? 0;
  }
  get parts() {
    return this._parts;
  }
  getPalette(e) {
    return e >= 0 && e < this._palettes.length ? this._palettes[e] : null;
  }
  getCurrentPart() {
    return this._selectedPartIndex >= 0 && this._selectedPartIndex < this._parts.length
      ? this._parts[this._selectedPartIndex]
      : null;
  }
  hasClubSelectionsOverLevel(e) {
    let selectedColors = this.getSelectedColors();
    for (let a of selectedColors) if (a != null && a.clubLevel > e) return true;
    let partSet = this.getCurrentPart()?.partSet;
    return partSet != null && partSet.clubLevel > e;
  }
  hasInvalidSellableItems(inventory) {
    let partSet = this.getCurrentPart()?.partSet;
    return partSet != null && partSet.isSellable && !(inventory?.hasFigureSetIdInInventory(partSet.id) ?? false);
  }
  stripClubItemsOverLevel(e) {
    let partSet = this.getCurrentPart()?.partSet;
    return partSet != null && partSet.clubLevel > e
      ? (this.selectPartIndex(0)?.partSet == null && this.selectPartIndex(1), true)
      : false;
  }
  stripClubColorsOverLevel(e) {
    let selectedColors = this.getSelectedColors();
    let palette = this.getPalette(0);
    let a = CategoryData.defaultColorId(palette, e);
    if (a === -1) return false;
    let s = [];
    let o = false;
    for (let d of selectedColors)
      if (d == null || d.clubLevel > e) {
        s.push(a);
        o = true;
      } else {
        s.push(d.id);
      }
    if (o) {
      this.selectColorIds(s);
    }
    return o;
  }
  stripInvalidSellableItems(inventory) {
    let partSet = this.getCurrentPart()?.partSet;
    return partSet != null && partSet.isSellable && !(inventory?.hasFigureSetIdInInventory(partSet.id) ?? false)
      ? (this.selectPartIndex(0)?.partSet == null && this.selectPartIndex(1), true)
      : false;
  }
  get selectedPartIndex() {
    return this._selectedPartIndex;
  }
  deselectColorIndex(e, t) {
    let palette = this.getPalette(t);
    let a = this.normalizeIndex(e);
    if (!(palette == null || a < 0 || a >= palette.length)) {
      palette[a].isSelected = false;
    }
  }
  getSelectedColors() {
    let e = [];
    for (let i = 0; i < this._paletteIndexes.length; i++) e.push(this.getSelectedColor(i)?.partColor ?? null);
    return e;
  }
  updatePartColors() {
    let selectedColors = this.getSelectedColors();
    for (let t of this._parts) t.colors = selectedColors;
  }
  normalizeIndex(e) {
    return Math.trunc(e ?? 0);
  }
  static defaultColorId(e, t) {
    if (e == null || e.length === 0) return -1;
    for (let r of e) if ((r.partColor?.clubLevel ?? Number.MAX_SAFE_INTEGER) <= t) return r.partColor?.id ?? -1;
    return -1;
  }
};
