var ReservedNamesListView = class {
  constructor(panel, freeButtonCaption) {
    this._panel = panel;
    this._freeButtonCaption = freeButtonCaption;
    let childByName = panel.findChildByName("reserved_names");
    if (!WindowTypeGuards.isItemListWindow(childByName)) throw new Error("Missing reserved names list");
    let row = childByName.removeListItemAt(0);
    if (!WindowTypeGuards.isWindowContainer(row)) throw new Error("Missing reserved name row");
    this._row = row;
    this._list = childByName;
  }
  static {
    __name(this, "ReservedNamesListView");
  }
  _list;
  _row;
  _buttons = [];
  dispose() {
    this._row.dispose();
    this._buttons.length = 0;
  }
  render(reservations) {
    let list = this._list;
    let scrollV = list.scrollV;
    list.destroyListItems();
    this._buttons.length = 0;
    for (let reservation of reservations) {
      let b = this._row.clone();
      if (!WindowTypeGuards.isWindowContainer(b)) continue;
      let childByName = b.findChildByName("previous_name");
      let childByName2 = b.findChildByName("free_name");
      if (childByName) {
        childByName.caption = reservation.reservedName;
      }
      if (childByName2) {
        childByName2.id = reservation.reservedNameId;
        childByName2.caption = this._freeButtonCaption;
        this._buttons.push(childByName2);
      }
      list.addListItem(b);
    }
    let childByName = this._panel.findChildByName("reserved_help");
    let childByName2 = this._panel.findChildByName("names_background");
    let childByName3 = this._panel.findChildByName("reserved_empty");
    let backButton = this._panel.findChildByName("back_reservations");
    if (!childByName || !childByName2 || !childByName3 || !backButton) return;
    let visibleRows = Math.max(1, Math.min(4, list.numListItems));
    childByName.visible = list.numListItems > 0;
    childByName2.y = (childByName.visible ? childByName.bottom : childByName.y) + 8;
    list.y = childByName2.y + 1;
    list.height = visibleRows * this._row.height + (visibleRows - 1) * list.spacing;
    childByName2.height = list.height + 2;
    childByName3.visible = list.numListItems === 0;
    childByName3.y = list.y + Math.floor((list.height - childByName3.height) / 2);
    childByName2.color = childByName3.visible ? 4294309358 : 4292006600;
    backButton.y = childByName2.bottom + 12;
    this._panel.height = backButton.bottom + 5;
    let width = list.visibleRegion.width;
    for (let i = 0; i < list.numListItems; i++) {
      let b = list.getListItemAt(i);
      if (b) {
        b.width = width;
      }
    }
    list.arrangeListItems();
    list.scrollV = scrollV;
  }
  updateReservedCount(limit, enabled) {
    let childByName = this._panel.findChildByName("reserved_count");
    if (childByName) {
      childByName.caption = limit > 0 ? `${this._list.numListItems} / ${limit}` : "";
      childByName.x = this._panel.width - childByName.width;
    }
    for (let button of this._buttons)
      if (enabled) {
        button.enable();
      } else {
        button.disable();
      }
  }
  get height() {
    return this._panel.height;
  }
};
