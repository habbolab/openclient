var PlayListEditorItemListView = class {
  constructor(widget, widgetItemList) {
    this._widget = widget;
    this._widgetItemList = widgetItemList;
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
  refresh(songs, playingItemIndex) {
    if (!(this._widgetItemList == null || songs == null)) {
      this._playingItemIndex = -1;
      this._items = [];
      this._widgetItemList.destroyListItems();
      for (let songInfo of songs) {
        let playListEditorItem = new PlayListEditorItem(
          this._widget,
          songInfo.name,
          songInfo.creator,
          this._widget.getDiskColorTransformFromSongData(songInfo.songData),
        );
        if (playListEditorItem.window != null) {
          playListEditorItem.window.procedure = this.itemEventProc;
          if (playListEditorItem.removeButton) {
            playListEditorItem.removeButton.procedure = this.itemEventProc;
          }
          this._widgetItemList.addListItem(playListEditorItem.window);
          this._items.push(playListEditorItem);
        }
      }
      this.setItemIndexPlaying(playingItemIndex);
    }
  }
  setItemIndexPlaying(playingItemIndex) {
    if (playingItemIndex < 0) {
      for (let item of this._items) item.setIconState(PlayListEditorItem.ICON_STATE_NORMAL);
      return;
    }
    if (!(playingItemIndex >= this._items.length)) {
      if (this._playingItemIndex >= 0 && this._playingItemIndex < this._items.length) {
        this._items[this._playingItemIndex]?.setIconState(PlayListEditorItem.ICON_STATE_NORMAL);
      }
      this._items[playingItemIndex]?.setIconState(PlayListEditorItem.ICON_STATE_PLAYING);
      this._playingItemIndex = playingItemIndex;
    }
  }
  deselectAny() {
    if (this._selectedItem != null) {
      this._selectedItem.deselect();
      this._selectedItem = null;
      this._selectedItemIndex = -1;
    }
  }
  itemEventProc = __name((event, target) => {
    let isDoubleClick = event.type === WindowMouseEvent.DOUBLE_CLICK;
    if (event.type !== WindowMouseEvent.CLICK && !isDoubleClick) return;
    if (target.name === "button_remove_from_playlist" || isDoubleClick) {
      this._selectedItem?.deselect();
      if (this._selectedItemIndex > -1) {
        this._widget.sendRemoveFromPlayListMessage(this._selectedItemIndex);
      }
      this._selectedItem = null;
      this._selectedItemIndex = -1;
      return;
    }
    this._selectedItem?.deselect();
    let listItemIndex = this._widgetItemList?.getListItemIndex(event.window) ?? -1;
    if (listItemIndex !== -1) {
      this._selectedItemIndex = listItemIndex;
      this._selectedItem = this._items[listItemIndex] ?? null;
      this._selectedItem?.select();
      this._widget.mainWindowHandler?.musicInventoryView?.deselectAny();
    }
  }, "itemEventProc");
};
