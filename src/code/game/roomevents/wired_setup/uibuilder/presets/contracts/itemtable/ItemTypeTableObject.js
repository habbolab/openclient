var ItemTypeTableObject = class ItemTypeTableObject {
  constructor(chestItemType, localizedName, displayCode, a = "", rbfe288ce7df3d7) {
    this._chestItemType = chestItemType;
    this._localizedName = localizedName;
    this._displayCode = displayCode;
    this._rbfe288ce7df3d7 = rbfe288ce7df3d7;
    this._localizedNameLower = StringUtil.toAlphaNumericLow(localizedName, rbfe288ce7df3d7);
    this._r519b79e83cbbe3 = a.toLowerCase();
  }
  static {
    __name(this, "ItemTypeTableObject");
  }
  _localizedNameLower;
  _r519b79e83cbbe3;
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
    return e === ItemTypeSelectionPreset.COL_FURNI_NAME && this.isUpdated(t);
  }
  isUpdated(e) {
    return e instanceof ItemTypeTableObject && this._localizedName !== e._localizedName;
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
  matchesSubstring(e, t) {
    let r = this._rbfe288ce7df3d7 === "tr" ? t : e;
    return this._localizedNameLower.includes(r) || this._r519b79e83cbbe3.includes(e) || this._displayCode.includes(e);
  }
};
