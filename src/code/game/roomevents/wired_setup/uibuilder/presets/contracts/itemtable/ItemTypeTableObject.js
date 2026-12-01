var ItemTypeTableObject = class {
  constructor(e, t, r) {
    this._chestItemType = e;
    this._localizedName = t;
    this._displayCode = r;
    this._localizedNameLower = t.toLowerCase();
  }
  static {
    __name(this, "ItemTypeTableObject");
  }
  _localizedNameLower;
  get identifier() {
    return `${this._chestItemType.isWallItem ? "1-" : "0-"}${this._displayCode}`;
  }
  getTableCell(e) {
    switch (e) {
      case ItemTypeSelectionPreset.COL_FURNI_NAME:
        return new TableCell(TableCell.TYPE_TEXT, this._localizedName, false, true);
      case ItemTypeSelectionPreset.COL_FURNI_CODE:
        return new TableCell(TableCell.TYPE_TEXT, this._displayCode, false, true);
      case ItemTypeSelectionPreset.COL_FURNI_TYPE: {
        let t = this._chestItemType.isWallItem
          ? "${inventory.filter.placement.wall}"
          : "${inventory.filter.placement.floor}";
        return new TableCell(TableCell.TYPE_TEXT, t);
      }
      default:
        return new TableCell(TableCell.TYPE_TEXT, "");
    }
  }
  isPropertyUpdated(e, t) {
    return false;
  }
  isUpdated(e) {
    return false;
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
  matchesSubstring(e) {
    return this._localizedNameLower.indexOf(e) !== -1 || this._displayCode.indexOf(e) !== -1;
  }
};
