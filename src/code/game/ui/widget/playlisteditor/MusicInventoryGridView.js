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
      let trackName = null;
      let diskColor = null;
      if (songInfo != null) {
        trackName = songInfo.name;
        diskColor = this._widget.getDiskColorTransformFromSongData(songInfo.songData);
      }
      let gridItem = null;
      if (keys.indexOf(songDiskInventoryDiskId) === -1) {
        gridItem = new MusicInventoryGridItem(
          this._widget,
          songDiskInventoryDiskId,
          songDiskInventorySongId,
          trackName,
          diskColor,
        );
      } else {
        gridItem = items.getValue(songDiskInventoryDiskId) ?? null;
        keys.splice(keys.indexOf(songDiskInventoryDiskId), 1);
      }
      if (gridItem?.window != null) {
        gridItem.window.procedure = this.gridItemEventProc;
        if (gridItem.toPlayListButton) {
          gridItem.toPlayListButton.procedure = this.gridItemEventProc;
        }
        this._musicItemGrid.addGridItem(gridItem.window);
        this._items.add(songDiskInventoryDiskId, gridItem);
      }
    }
    for (let diskId of keys) {
      (items.getValue(diskId) ?? null)?.destroy();
      items.remove(diskId);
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
  gridItemEventProc = __name((event, target) => {
    let isDoubleClick = event.type === WindowMouseEvent.DOUBLE_CLICK;
    if (event.type !== WindowMouseEvent.CLICK && !isDoubleClick) return;
    if (target.name === "button_to_playlist" || isDoubleClick) {
      if (this._selectedItem != null) {
        this._selectedItem.deselect();
        this.stopPreview();
        this._widget.sendAddToPlayListMessage(this._selectedItem.diskId);
        this._selectedItem = null;
      }
      return;
    }
    if (target.name === "button_play_pause") {
      if (this._selectedItem?.playButtonState === MusicInventoryGridItem.BUTTON_STATE_PLAY) {
        this._selectedItem.playButtonState = MusicInventoryGridItem.BUTTON_STATE_DOWNLOAD;
        this._widget.playUserSong(this._selectedItem.songId);
      } else {
        this.stopPreview();
      }
      return;
    }
    let gridItemIndex = this._musicItemGrid?.getGridItemIndex(event.window) ?? -1;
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
  onSongInfoReceivedEvent = __name((event) => {
    let songInfo = this._musicController?.getSongInfo(event.id);
    if (songInfo == null) return;
    let value = this._items.getValue(event.id) ?? null;
    let diskColorTransformFromSongData = this._widget.getDiskColorTransformFromSongData(songInfo.songData);
    value?.update(event.id, songInfo.name, diskColorTransformFromSongData);
  }, "onSongInfoReceivedEvent");
};
