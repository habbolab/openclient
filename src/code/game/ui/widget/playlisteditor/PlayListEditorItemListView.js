var PlayListEditorItemListView = class {
  constructor(e, t) {
    this._widget = e;
    this._widgetItemList = t;
  }
  static {
    __name(this, "PlayListEditorItemListView");
  }
  _items = [];
  _selectedItem = null;
  _selectedItemIndex = -1;
  _playingItemIndex = -1;
  get selectedItemIndex() {
    return this._selectedItemIndex;
  }
  destroy() {
    this._widgetItemList?.destroyListItems();
  }
  refresh(e, t) {
    if (!(this._widgetItemList == null || e == null)) {
      this._playingItemIndex = -1;
      this._items = [];
      this._widgetItemList.destroyListItems();
      for (let r of e) {
        let a = new PlayListEditorItem(
          this._widget,
          r.name,
          r.creator,
          this._widget.getDiskColorTransformFromSongData(r.songData),
        );
        if (a.window != null) {
          a.window.procedure = this.itemEventProc;
          if (a.removeButton) {
            a.removeButton.procedure = this.itemEventProc;
          }
          this._widgetItemList.addListItem(a.window);
          this._items.push(a);
        }
      }
      this.setItemIndexPlaying(t);
    }
  }
  setItemIndexPlaying(e) {
    if (e < 0) {
      for (let t of this._items) t.setIconState(PlayListEditorItem.ICON_STATE_NORMAL);
      return;
    }
    if (!(e >= this._items.length)) {
      if (this._playingItemIndex >= 0 && this._playingItemIndex < this._items.length) {
        this._items[this._playingItemIndex]?.setIconState(PlayListEditorItem.ICON_STATE_NORMAL);
      }
      this._items[e]?.setIconState(PlayListEditorItem.ICON_STATE_PLAYING);
      this._playingItemIndex = e;
    }
  }
  deselectAny() {
    if (this._selectedItem != null) {
      this._selectedItem.deselect();
      this._selectedItem = null;
      this._selectedItemIndex = -1;
    }
  }
  itemEventProc = __name((e, t) => {
    let r = e.type === WindowMouseEvent.DOUBLE_CLICK;
    if (e.type !== WindowMouseEvent.CLICK && !r) return;
    if (t.name === "button_remove_from_playlist" || r) {
      this._selectedItem?.deselect();
      if (this._selectedItemIndex > -1) {
        this._widget.sendRemoveFromPlayListMessage(this._selectedItemIndex);
      }
      this._selectedItem = null;
      this._selectedItemIndex = -1;
      return;
    }
    this._selectedItem?.deselect();
    let a = this._widgetItemList?.getListItemIndex(e.window) ?? -1;
    if (a !== -1) {
      this._selectedItemIndex = a;
      this._selectedItem = this._items[a] ?? null;
      this._selectedItem?.select();
      this._widget.mainWindowHandler?.musicInventoryView?.deselectAny();
    }
  }, "itemEventProc");
};
