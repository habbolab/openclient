var FurniChooserTableObject = class {
  constructor(chooserItem) {
    this._chooserItem = chooserItem;
  }
  static {
    __name(this, "FurniChooserTableObject");
  }
  get chooserItem() {
    return this._chooserItem;
  }
  get identifier() {
    return `${this._chooserItem.category}-${this._chooserItem.id}`;
  }
  getTableCell(columnName) {
    switch (columnName) {
      case ChooserFurniView.COLUMN_FURNI_NAME:
        return new TableCell(TableCell.TYPE_TEXT, this._chooserItem.name, false, true);
      case ChooserFurniView.COLUMN_FURNI_OWNER:
        return this._chooserItem.owner == null ||
          FurniId.isBuilderClubId(this._chooserItem.id) ||
          FurniId.isTempId(this._chooserItem.id)
          ? new TableCell(TableCell.TYPE_TEXT, "-")
          : new TableCell(TableCell.TYPE_TEXT, this._chooserItem.owner, false, true);
      case ChooserFurniView.COLUMN_ID:
        return new TableCell(TableCell.TYPE_TEXT, `${this._chooserItem.id}`, false, true);
      default:
        return new TableCell(TableCell.TYPE_TEXT, "");
    }
  }
  isPropertyUpdated(columnIndex, value) {
    return false;
  }
  isUpdated(other) {
    return false;
  }
};
