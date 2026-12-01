var MusicInventoryStatusView = class MusicInventoryStatusView {
  constructor(e, t) {
    this._widget = e;
    this._container = t;
    this.createWindows();
    this.hide();
  }
  static {
    __name(this, "MusicInventoryStatusView");
  }
  static BUY_MORE = "MISV_BUY_MORE";
  static PREVIEW_PLAYING = "MISV_PREVIEW_PLAYING";
  _windows = new HabboMap();
  _currentView = "";
  _previewPlayTrackName = null;
  _previewPlayAuthorName = null;
  destroy() {
    for (let e of this._windows.getValues()) e.destroy();
    this._windows.dispose();
    this._previewPlayTrackName = null;
    this._previewPlayAuthorName = null;
  }
  show() {
    this._container.visible = true;
  }
  hide() {
    this._container.visible = false;
  }
  selectView(e) {
    if (this._container.numChildren > 0) {
      this._container.removeChildAt(0);
    }
    let t = this._windows.getValue(e) ?? null;
    if (t != null) {
      this._container.addChildAt(t, 0);
      this._currentView = e;
    }
  }
  set songName(e) {
    if (this._previewPlayTrackName != null) {
      this._previewPlayTrackName.text = e;
    }
  }
  set authorName(e) {
    if (this._previewPlayAuthorName != null) {
      this._previewPlayAuthorName.text = e;
    }
  }
  setPreviewPlayingBackgroundImage(e, t = true) {
    this.blitBackgroundImage(MusicInventoryStatusView.PREVIEW_PLAYING, "preview_play_background_image", e);
    if (t && e != null) {
      e.dispose();
    }
  }
  setGetMoreMusicBackgroundImage(e, t = true) {
    this.blitBackgroundImage(MusicInventoryStatusView.BUY_MORE, "get_more_music_background_image", e);
    if (t && e != null) {
      e.dispose();
    }
  }
  createWindows() {
    let e = this._widget.assets?.getAssetByName("playlisteditor_inventory_subwindow_play_preview");
    let t = this._widget.windowManager?.buildFromXML(e?.content);
    if (t != null) {
      this._windows.add(MusicInventoryStatusView.PREVIEW_PLAYING, t);
      this._previewPlayTrackName = t.getChildByName("preview_play_track_name");
      this._previewPlayAuthorName = t.getChildByName("preview_play_author_name");
      t.getChildByName("stop_preview_button")?.addEventListener(WindowMouseEvent.CLICK, this.onStopPreviewClicked);
      this.setPreviewPlayingBackgroundImage(
        this._widget.getImageGalleryAssetBitmap(PlayListEditorWidgetAssetsEnum.PREVIEW_BACKGROUND_LOADABLE_ASSET),
      );
      this.assignAssetByNameToElement("jb_icon_disc", t.getChildByName("song_name_icon_bitmap"));
      this.assignAssetByNameToElement("jb_icon_composer", t.getChildByName("author_name_icon_bitmap"));
    }
    e = this._widget.assets?.getAssetByName("playlisteditor_inventory_subwindow_get_more_music");
    t = this._widget.windowManager?.buildFromXML(e?.content);
    if (t != null) {
      this._windows.add(MusicInventoryStatusView.BUY_MORE, t);
      t.getChildByName("open_catalog_button")?.addEventListener(
        WindowMouseEvent.CLICK,
        this.onOpenCatalogButtonClicked,
      );
      this.setGetMoreMusicBackgroundImage(
        this._widget.getImageGalleryAssetBitmap(
          PlayListEditorWidgetAssetsEnum.GET_MORE_MUSIC_BACKGROUND_LOADABLE_ASSET,
        ),
      );
    }
  }
  blitBackgroundImage(e, t, r) {
    let s = (this._windows.getValue(e) ?? null)?.getChildByName(t);
    if (s == null || r == null) return;
    let o = new BitmapData(s.width, s.height, false, 4294967295);
    o.copyPixels(r, r.rect, new FlashPoint(0, 0));
    s.bitmap = o;
  }
  assignAssetByNameToElement(e, t) {
    let a = this._widget.assets?.getAssetByName(e)?.content;
    if (t != null && a != null) {
      t.bitmap = a.clone();
    }
  }
  onOpenCatalogButtonClicked = __name((e) => {
    this._widget.openSongDiskShopCataloguePage();
  }, "onOpenCatalogButtonClicked");
  onStopPreviewClicked = __name((e) => {
    this._widget.stopUserSong();
  }, "onStopPreviewClicked");
};
