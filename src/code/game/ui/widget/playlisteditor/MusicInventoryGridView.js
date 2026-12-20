var MusicInventoryGridView = class {
  constructor(widget, musicItemGrid, musicController) {
    this._widget = widget;
    this._musicItemGrid = musicItemGrid;
    this._musicController = musicController;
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
    let items = this._items;
    let keys = items.getKeys();
    this._items = new HabboMap();
    let songDiskInventorySize = this._musicController.getSongDiskInventorySize();
    for (let i = 0; i < songDiskInventorySize; i++) {
      let songDiskInventoryDiskId = this._musicController.getSongDiskInventoryDiskId(i);
      let songDiskInventorySongId = this._musicController.getSongDiskInventorySongId(i);
      let songInfo = this._musicController.getSongInfo(songDiskInventorySongId);
      let c = null;
      let f = null;
      if (songInfo != null) {
        c = songInfo.name;
        f = this._widget.getDiskColorTransformFromSongData(songInfo.songData);
      }
      let l = null;
      if (keys.indexOf(songDiskInventoryDiskId) === -1) {
        l = new MusicInventoryGridItem(this._widget, songDiskInventoryDiskId, songDiskInventorySongId, c, f);
      } else {
        l = items.getValue(songDiskInventoryDiskId) ?? null;
        keys.splice(keys.indexOf(songDiskInventoryDiskId), 1);
      }
      if (l?.window != null) {
        l.window.procedure = this.gridItemEventProc;
        if (l.toPlayListButton) {
          l.toPlayListButton.procedure = this.gridItemEventProc;
        }
        this._musicItemGrid.addGridItem(l.window);
        this._items.add(songDiskInventoryDiskId, l);
      }
    }
    for (let a of keys) {
      (items.getValue(a) ?? null)?.destroy();
      items.remove(a);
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
    let gridItemIndex = this._musicItemGrid?.getGridItemIndex(e.window) ?? -1;
    if (gridItemIndex === -1) return;
    let withIndex = this._items.getWithIndex(gridItemIndex);
    if (withIndex !== this._selectedItem) {
      this._selectedItem?.deselect();
      this._selectedItem = withIndex;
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
    let songInfo = this._musicController?.getSongInfo(e.id);
    if (songInfo == null) return;
    let value = this._items.getValue(e.id) ?? null;
    let diskColorTransformFromSongData = this._widget.getDiskColorTransformFromSongData(songInfo.songData);
    value?.update(e.id, songInfo.name, diskColorTransformFromSongData);
  }, "onSongInfoReceivedEvent");
};
