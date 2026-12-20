var ReservedNamesListView = class {
  constructor(panel, freeButtonCaption) {
    this._panel = panel;
    this._freeButtonCaption = freeButtonCaption;
    let reservedNames = panel.findChildByName("reserved_names");
    if (!WindowTypeGuards.isItemListWindow(reservedNames)) throw new Error("Missing reserved names list");
    let row = reservedNames.removeListItemAt(0);
    if (!WindowTypeGuards.isWindowContainer(row)) throw new Error("Missing reserved name row");
    this._row = row;
    this._list = reservedNames;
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
      let row = this._row.clone();
      if (!WindowTypeGuards.isWindowContainer(row)) continue;
      let previousName = row.findChildByName("previous_name");
      let freeName = row.findChildByName("free_name");
      if (previousName) {
        previousName.caption = reservation.reservedName;
      }
      if (freeName) {
        freeName.id = reservation.reservedNameId;
        freeName.caption = this._freeButtonCaption;
        this._buttons.push(freeName);
      }
      list.addListItem(row);
    }
    let reservedHelp = this._panel.findChildByName("reserved_help");
    let namesBackground = this._panel.findChildByName("names_background");
    let reservedEmpty = this._panel.findChildByName("reserved_empty");
    let backButton = this._panel.findChildByName("back_reservations");
    if (!reservedHelp || !namesBackground || !reservedEmpty || !backButton) return;
    let visibleRows = Math.max(1, Math.min(4, list.numListItems));
    reservedHelp.visible = list.numListItems > 0;
    namesBackground.y = (reservedHelp.visible ? reservedHelp.bottom : reservedHelp.y) + 8;
    list.y = namesBackground.y + 1;
    list.height = visibleRows * this._row.height + (visibleRows - 1) * list.spacing;
    namesBackground.height = list.height + 2;
    reservedEmpty.visible = list.numListItems === 0;
    reservedEmpty.y = list.y + Math.floor((list.height - reservedEmpty.height) / 2);
    namesBackground.color = reservedEmpty.visible ? 4294309358 : 4292006600;
    backButton.y = namesBackground.bottom + 12;
    this._panel.height = backButton.bottom + 5;
    let width = list.visibleRegion.width;
    for (let i = 0; i < list.numListItems; i++) {
      let listItem = list.getListItemAt(i);
      if (listItem) {
        listItem.width = width;
      }
    }
    list.arrangeListItems();
    list.scrollV = scrollV;
  }
  updateReservedCount(limit, enabled) {
    let reservedCount = this._panel.findChildByName("reserved_count");
    if (reservedCount) {
      reservedCount.caption = limit > 0 ? `${this._list.numListItems} / ${limit}` : "";
      reservedCount.x = this._panel.width - reservedCount.width;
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
