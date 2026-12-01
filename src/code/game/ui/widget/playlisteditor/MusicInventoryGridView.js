var MusicInventoryGridView = class {
  constructor(e, t, r) {
    this._widget = e;
    this._musicItemGrid = t;
    this._musicController = r;
    this._musicController?.events.addEventListener?.(
      SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED,
      this.onSongInfoReceivedEvent,
    );
  }
  static {
    __name(this, "MusicInventoryGridView");
  }
  _items = new HabboMap();
  _selectedItem = null;
  get itemCount() {
    return this._items.length;
  }
  destroy() {
    this._musicItemGrid?.destroyGridItems();
    this._musicItemGrid = null;
    this._musicController?.events.removeEventListener?.(
      SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED,
      this.onSongInfoReceivedEvent,
    );
    this._musicController = null;
    this._items.reset();
    this._selectedItem = null;
    this._widget = null;
  }
  refresh() {
    if (this._musicItemGrid == null || this._musicController == null) return;
    this._musicItemGrid.removeGridItems();
    let e = this._items;
    let t = e.getKeys();
    this._items = new HabboMap();
    let r = this._musicController.getSongDiskInventorySize();
    for (let a = 0; a < r; a++) {
      let s = this._musicController.getSongDiskInventoryDiskId(a);
      let o = this._musicController.getSongDiskInventorySongId(a);
      let d = this._musicController.getSongInfo(o);
      let c = null;
      let f = null;
      if (d != null) {
        c = d.name;
        f = this._widget.getDiskColorTransformFromSongData(d.songData);
      }
      let l = null;
      if (t.indexOf(s) === -1) {
        l = new MusicInventoryGridItem(this._widget, s, o, c, f);
      } else {
        l = e.getValue(s) ?? null;
        t.splice(t.indexOf(s), 1);
      }
      if (l?.window != null) {
        l.window.procedure = this.gridItemEventProc;
        if (l.toPlayListButton) {
          l.toPlayListButton.procedure = this.gridItemEventProc;
        }
        this._musicItemGrid.addGridItem(l.window);
        this._items.add(s, l);
      }
    }
    for (let a of t) {
      (e.getValue(a) ?? null)?.destroy();
      e.remove(a);
    }
  }
  setPreviewIconToPause() {
    if (this._selectedItem != null) {
      this._selectedItem.playButtonState = MusicInventoryGridItem.BUTTON_STATE_PAUSE;
    }
  }
  setPreviewIconToPlay() {
    if (this._selectedItem != null) {
      this._selectedItem.playButtonState = MusicInventoryGridItem.BUTTON_STATE_PLAY;
    }
  }
  deselectAny() {
    if (this._selectedItem != null) {
      this._selectedItem.deselect();
      this._selectedItem = null;
    }
  }
  gridItemEventProc = __name((e, t) => {
    let r = e.type === WindowMouseEvent.DOUBLE_CLICK;
    if (e.type !== WindowMouseEvent.CLICK && !r) return;
    if (t.name === "button_to_playlist" || r) {
      if (this._selectedItem != null) {
        this._selectedItem.deselect();
        this.stopPreview();
        this._widget.sendAddToPlayListMessage(this._selectedItem.diskId);
        this._selectedItem = null;
      }
      return;
    }
    if (t.name === "button_play_pause") {
      if (this._selectedItem?.playButtonState === MusicInventoryGridItem.BUTTON_STATE_PLAY) {
        this._selectedItem.playButtonState = MusicInventoryGridItem.BUTTON_STATE_DOWNLOAD;
        this._widget.playUserSong(this._selectedItem.songId);
      } else {
        this.stopPreview();
      }
      return;
    }
    let a = this._musicItemGrid?.getGridItemIndex(e.window) ?? -1;
    if (a === -1) return;
    let s = this._items.getWithIndex(a);
    if (s !== this._selectedItem) {
      this._selectedItem?.deselect();
      this._selectedItem = s;
      this._selectedItem?.select();
      this.stopPreview();
    }
    this._widget.mainWindowHandler?.playListEditorView?.deselectAny();
  }, "gridItemEventProc");
  stopPreview() {
    this._widget.stopUserSong();
    this.setPreviewIconToPlay();
  }
  onSongInfoReceivedEvent = __name((e) => {
    let t = this._musicController?.getSongInfo(e.id);
    if (t == null) return;
    let r = this._items.getValue(e.id) ?? null;
    let a = this._widget.getDiskColorTransformFromSongData(t.songData);
    r?.update(e.id, t.name, a);
  }, "onSongInfoReceivedEvent");
};
