var ReservedNamesListView = class {
  constructor(e, t) {
    this._panel = e;
    this._freeButtonCaption = t;
    let r = e.findChildByName("reserved_names");
    if (!WindowTypeGuards.isItemListWindow(r)) throw new Error("Missing reserved names list");
    let a = r.removeListItemAt(0);
    if (!WindowTypeGuards.isWindowContainer(a)) throw new Error("Missing reserved name row");
    this._row = a;
    this._list = r;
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
  render(e) {
    let t = this._list;
    let r = t.scrollV;
    t.destroyListItems();
    this._buttons.length = 0;
    for (let l of e) {
      let b = this._row.clone();
      if (!WindowTypeGuards.isWindowContainer(b)) continue;
      let _ = b.findChildByName("previous_name");
      let u = b.findChildByName("free_name");
      if (_) {
        _.caption = l.reservedName;
      }
      if (u) {
        u.id = l.reservedNameId;
        u.caption = this._freeButtonCaption;
        this._buttons.push(u);
      }
      t.addListItem(b);
    }
    let a = this._panel.findChildByName("reserved_help");
    let s = this._panel.findChildByName("names_background");
    let o = this._panel.findChildByName("reserved_empty");
    let d = this._panel.findChildByName("back_reservations");
    if (!a || !s || !o || !d) return;
    let c = Math.max(1, Math.min(4, t.numListItems));
    a.visible = t.numListItems > 0;
    s.y = (a.visible ? a.bottom : a.y) + 8;
    t.y = s.y + 1;
    t.height = c * this._row.height + (c - 1) * t.spacing;
    s.height = t.height + 2;
    o.visible = t.numListItems === 0;
    o.y = t.y + Math.floor((t.height - o.height) / 2);
    s.color = o.visible ? 4294309358 : 4292006600;
    d.y = s.bottom + 12;
    this._panel.height = d.bottom + 5;
    let f = t.visibleRegion.width;
    for (let l = 0; l < t.numListItems; l++) {
      let b = t.getListItemAt(l);
      if (b) {
        b.width = f;
      }
    }
    t.arrangeListItems();
    t.scrollV = r;
  }
  updateReservedCount(e, t) {
    let r = this._panel.findChildByName("reserved_count");
    if (r) {
      r.caption = e > 0 ? `${this._list.numListItems} / ${e}` : "";
      r.x = this._panel.width - r.width;
    }
    for (let a of this._buttons)
      if (t) {
        a.enable();
      } else {
        a.disable();
      }
  }
  get height() {
    return this._panel.height;
  }
};
