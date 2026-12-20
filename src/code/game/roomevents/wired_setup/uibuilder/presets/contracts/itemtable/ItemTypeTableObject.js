var ItemTypeTableObject = class ItemTypeTableObject {
  constructor(chestItemType, localizedName, displayCode, alternateName = "", rbfe288ce7df3d7) {
    this._chestItemType = chestItemType;
    this._localizedName = localizedName;
    this._displayCode = displayCode;
    this._rbfe288ce7df3d7 = rbfe288ce7df3d7;
    this._localizedNameLower = StringUtil.toAlphaNumericLow(localizedName, rbfe288ce7df3d7);
    this._r519b79e83cbbe3 = alternateName.toLowerCase();
  }
  static {
    __name(this, "ItemTypeTableObject");
  }
  _localizedNameLower;
  _r519b79e83cbbe3;
  get identifier() {
    return `${this._chestItemType.isWallItem ? "1-" : "0-"}${this._displayCode}`;
  }
  getTableCell(column) {
    switch (column) {
      case ItemTypeSelectionPreset.COL_FURNI_NAME:
        return new TableCell(TableCell.TYPE_TEXT, this._localizedName, false, true);
      case ItemTypeSelectionPreset.COL_FURNI_CODE:
        return new TableCell(TableCell.TYPE_TEXT, this._displayCode, false, true);
      case ItemTypeSelectionPreset.COL_FURNI_TYPE: {
        let placement = this._chestItemType.isWallItem
          ? "${inventory.filter.placement.wall}"
          : "${inventory.filter.placement.floor}";
        return new TableCell(TableCell.TYPE_TEXT, placement);
      }
      default:
        return new TableCell(TableCell.TYPE_TEXT, "");
    }
  }
  isPropertyUpdated(column, tableObject) {
    return column === ItemTypeSelectionPreset.COL_FURNI_NAME && this.isUpdated(tableObject);
  }
  isUpdated(tableObject) {
    return tableObject instanceof ItemTypeTableObject && this._localizedName !== tableObject._localizedName;
  }
  get chestItemType() {
    return this._chestItemType;
  }
  get localizedName() {
    return this._localizedName;
  }
  get displayCode() {
    return this._displayCode;
  }
  matchesSubstring(searchTerm, normalizedTerm) {
    let term = this._rbfe288ce7df3d7 === "tr" ? normalizedTerm : searchTerm;
    return (
      this._localizedNameLower.includes(term) ||
      this._r519b79e83cbbe3.includes(searchTerm) ||
      this._displayCode.includes(searchTerm)
    );
  }
};
