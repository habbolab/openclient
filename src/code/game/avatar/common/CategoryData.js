var CategoryData = class CategoryData {
  static {
    __name(this, "CategoryData");
  }
  _parts;
  _palettes;
  _selectedPartIndex = -1;
  _paletteIndexes;
  constructor(e, t) {
    this._parts = e;
    this._palettes = t;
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
    for (let t = 0; t < this._parts.length; t++)
      if (this._parts[t].id === e) {
        this.selectPartIndex(t);
        return;
      }
  }
  selectColorIds(e) {
    this._paletteIndexes = new Array(e.length);
    for (let t = 0; t < this._palettes.length; t++) {
      let r = this.getPalette(t);
      if (r == null) continue;
      let a = e.length > t ? e[t] : 0;
      if (e.length <= t) {
        a = r[0]?.partColor?.id ?? 0;
      }
      for (let s = 0; s < r.length; s++) {
        let o = r[s];
        let d = o.partColor?.id === a;
        if (d) {
          this._paletteIndexes[t] = s;
        }
        o.isSelected = d;
      }
    }
    this.updatePartColors();
  }
  selectPartIndex(e) {
    if (this._selectedPartIndex >= 0 && this._selectedPartIndex < this._parts.length) {
      this._parts[this._selectedPartIndex].isSelected = false;
    }
    if (e >= 0 && e < this._parts.length) {
      let t = this._parts[e];
      t.isSelected = true;
      this._selectedPartIndex = e;
      return t;
    }
    return null;
  }
  selectColorIndex(e, t) {
    let r = this.getPalette(t);
    if (r == null || e < 0 || e >= r.length) return null;
    this.deselectColorIndex(this._paletteIndexes[t], t);
    this._paletteIndexes[t] = e;
    let a = r[e];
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
    for (let a = 0; a < this._paletteIndexes.length; a++) {
      let s = this._palettes[a];
      if (s == null || s.length === 0) continue;
      let o = s[this._paletteIndexes[a]];
      t.push(o?.partColor?.id ?? e);
    }
    let r = this.getCurrentPart();
    return r == null ? null : t.slice(0, Math.max(r.colorLayerCount, 1));
  }
  getSelectedColor(e) {
    let t = this.getPalette(e);
    let r = this.getCurrentColorIndex(e);
    return t != null && r >= 0 && r < t.length ? t[r] : null;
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
    let t = this.getSelectedColors();
    for (let a of t) if (a != null && a.clubLevel > e) return true;
    let r = this.getCurrentPart()?.partSet;
    return r != null && r.clubLevel > e;
  }
  hasInvalidSellableItems(e) {
    let t = this.getCurrentPart()?.partSet;
    return t != null && t.isSellable && !(e?.hasFigureSetIdInInventory(t.id) ?? false);
  }
  stripClubItemsOverLevel(e) {
    let t = this.getCurrentPart()?.partSet;
    return t != null && t.clubLevel > e
      ? (this.selectPartIndex(0)?.partSet == null && this.selectPartIndex(1), true)
      : false;
  }
  stripClubColorsOverLevel(e) {
    let t = this.getSelectedColors();
    let r = this.getPalette(0);
    let a = CategoryData.defaultColorId(r, e);
    if (a === -1) return false;
    let s = [];
    let o = false;
    for (let d of t)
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
  stripInvalidSellableItems(e) {
    let t = this.getCurrentPart()?.partSet;
    return t != null && t.isSellable && !(e?.hasFigureSetIdInInventory(t.id) ?? false)
      ? (this.selectPartIndex(0)?.partSet == null && this.selectPartIndex(1), true)
      : false;
  }
  get selectedPartIndex() {
    return this._selectedPartIndex;
  }
  deselectColorIndex(e, t) {
    let r = this.getPalette(t);
    let a = this.normalizeIndex(e);
    if (!(r == null || a < 0 || a >= r.length)) {
      r[a].isSelected = false;
    }
  }
  getSelectedColors() {
    let e = [];
    for (let t = 0; t < this._paletteIndexes.length; t++) e.push(this.getSelectedColor(t)?.partColor ?? null);
    return e;
  }
  updatePartColors() {
    let e = this.getSelectedColors();
    for (let t of this._parts) t.colors = e;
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
