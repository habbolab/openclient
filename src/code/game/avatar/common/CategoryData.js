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
    for (let part of this._parts) part.dispose();
    for (let palette of this._palettes) for (let colorItem of palette) colorItem.dispose();
    this._parts = [];
    this._palettes = [];
    this._selectedPartIndex = -1;
    this._paletteIndexes = [];
  }
  selectPartId(partId) {
    for (let i = 0; i < this._parts.length; i++)
      if (this._parts[i].id === partId) {
        this.selectPartIndex(i);
        return;
      }
  }
  selectColorIds(colorIds) {
    this._paletteIndexes = new Array(colorIds.length);
    for (let i = 0; i < this._palettes.length; i++) {
      let palette = this.getPalette(i);
      if (palette == null) continue;
      let colorId = colorIds.length > i ? colorIds[i] : 0;
      if (colorIds.length <= i) {
        colorId = palette[0]?.partColor?.id ?? 0;
      }
      for (let j = 0; j < palette.length; j++) {
        let colorItem = palette[j];
        let isSelected = colorItem.partColor?.id === colorId;
        if (isSelected) {
          this._paletteIndexes[i] = j;
        }
        colorItem.isSelected = isSelected;
      }
    }
    this.updatePartColors();
  }
  selectPartIndex(selectedPartIndex) {
    if (this._selectedPartIndex >= 0 && this._selectedPartIndex < this._parts.length) {
      this._parts[this._selectedPartIndex].isSelected = false;
    }
    if (selectedPartIndex >= 0 && selectedPartIndex < this._parts.length) {
      let part = this._parts[selectedPartIndex];
      part.isSelected = true;
      this._selectedPartIndex = selectedPartIndex;
      return part;
    }
    return null;
  }
  selectColorIndex(colorIndex, paletteIndex) {
    let palette = this.getPalette(paletteIndex);
    if (palette == null || colorIndex < 0 || colorIndex >= palette.length) return null;
    this.deselectColorIndex(this._paletteIndexes[paletteIndex], paletteIndex);
    this._paletteIndexes[paletteIndex] = colorIndex;
    let colorItem = palette[colorIndex];
    colorItem.isSelected = true;
    this.updatePartColors();
    return colorItem;
  }
  getCurrentColorIndex(paletteIndex) {
    return this._paletteIndexes.length <= paletteIndex ? 0 : this.normalizeIndex(this._paletteIndexes[paletteIndex]);
  }
  getSelectedColorIds() {
    if (this._paletteIndexes.length === 0 || this._palettes.length === 0) return null;
    let defaultColorId = this._palettes[0][0]?.partColor?.id ?? 0;
    let colorIds = [];
    for (let i = 0; i < this._paletteIndexes.length; i++) {
      let palette = this._palettes[i];
      if (palette == null || palette.length === 0) continue;
      let colorItem = palette[this._paletteIndexes[i]];
      colorIds.push(colorItem?.partColor?.id ?? defaultColorId);
    }
    let currentPart = this.getCurrentPart();
    return currentPart == null ? null : colorIds.slice(0, Math.max(currentPart.colorLayerCount, 1));
  }
  getSelectedColor(paletteIndex) {
    let palette = this.getPalette(paletteIndex);
    let currentColorIndex = this.getCurrentColorIndex(paletteIndex);
    return palette != null && currentColorIndex >= 0 && currentColorIndex < palette.length
      ? palette[currentColorIndex]
      : null;
  }
  getCurrentColorId(paletteIndex) {
    return this.getSelectedColor(paletteIndex)?.partColor?.id ?? 0;
  }
  get parts() {
    return this._parts;
  }
  getPalette(paletteIndex) {
    return paletteIndex >= 0 && paletteIndex < this._palettes.length ? this._palettes[paletteIndex] : null;
  }
  getCurrentPart() {
    return this._selectedPartIndex >= 0 && this._selectedPartIndex < this._parts.length
      ? this._parts[this._selectedPartIndex]
      : null;
  }
  hasClubSelectionsOverLevel(clubLevel) {
    let selectedColors = this.getSelectedColors();
    for (let partColor of selectedColors) if (partColor != null && partColor.clubLevel > clubLevel) return true;
    let partSet = this.getCurrentPart()?.partSet;
    return partSet != null && partSet.clubLevel > clubLevel;
  }
  hasInvalidSellableItems(inventory) {
    let partSet = this.getCurrentPart()?.partSet;
    return partSet != null && partSet.isSellable && !(inventory?.hasFigureSetIdInInventory(partSet.id) ?? false);
  }
  stripClubItemsOverLevel(clubLevel) {
    let partSet = this.getCurrentPart()?.partSet;
    return partSet != null && partSet.clubLevel > clubLevel
      ? (this.selectPartIndex(0)?.partSet == null && this.selectPartIndex(1), true)
      : false;
  }
  stripClubColorsOverLevel(clubLevel) {
    let selectedColors = this.getSelectedColors();
    let palette = this.getPalette(0);
    let defaultId = CategoryData.defaultColorId(palette, clubLevel);
    if (defaultId === -1) return false;
    let colorIds = [];
    let hasChanged = false;
    for (let partColor of selectedColors)
      if (partColor == null || partColor.clubLevel > clubLevel) {
        colorIds.push(defaultId);
        hasChanged = true;
      } else {
        colorIds.push(partColor.id);
      }
    if (hasChanged) {
      this.selectColorIds(colorIds);
    }
    return hasChanged;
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
  deselectColorIndex(colorIndex, paletteIndex) {
    let palette = this.getPalette(paletteIndex);
    let normalizedIndex = this.normalizeIndex(colorIndex);
    if (!(palette == null || normalizedIndex < 0 || normalizedIndex >= palette.length)) {
      palette[normalizedIndex].isSelected = false;
    }
  }
  getSelectedColors() {
    let colors = [];
    for (let i = 0; i < this._paletteIndexes.length; i++) colors.push(this.getSelectedColor(i)?.partColor ?? null);
    return colors;
  }
  updatePartColors() {
    let selectedColors = this.getSelectedColors();
    for (let part of this._parts) part.colors = selectedColors;
  }
  normalizeIndex(index) {
    return Math.trunc(index ?? 0);
  }
  static defaultColorId(palette, clubLevel) {
    if (palette == null || palette.length === 0) return -1;
    for (let colorItem of palette)
      if ((colorItem.partColor?.clubLevel ?? Number.MAX_SAFE_INTEGER) <= clubLevel)
        return colorItem.partColor?.id ?? -1;
    return -1;
  }
};
