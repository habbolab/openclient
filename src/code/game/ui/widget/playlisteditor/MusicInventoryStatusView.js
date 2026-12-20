var MusicInventoryStatusView = class MusicInventoryStatusView {
  constructor(widget, container) {
    this._widget = widget;
    this._container = container;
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
    for (let subWindow of this._windows.getValues()) subWindow.destroy();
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
  selectView(currentView) {
    if (this._container.numChildren > 0) {
      this._container.removeChildAt(0);
    }
    let value = this._windows.getValue(currentView) ?? null;
    if (value != null) {
      this._container.addChildAt(value, 0);
      this._currentView = currentView;
    }
  }
  set songName(songName) {
    if (this._previewPlayTrackName != null) {
      this._previewPlayTrackName.text = songName;
    }
  }
  set authorName(authorName) {
    if (this._previewPlayAuthorName != null) {
      this._previewPlayAuthorName.text = authorName;
    }
  }
  setPreviewPlayingBackgroundImage(bitmapData, disposeBitmap = true) {
    this.blitBackgroundImage(MusicInventoryStatusView.PREVIEW_PLAYING, "preview_play_background_image", bitmapData);
    if (disposeBitmap && bitmapData != null) {
      bitmapData.dispose();
    }
  }
  setGetMoreMusicBackgroundImage(bitmapData, disposeBitmap = true) {
    this.blitBackgroundImage(MusicInventoryStatusView.BUY_MORE, "get_more_music_background_image", bitmapData);
    if (disposeBitmap && bitmapData != null) {
      bitmapData.dispose();
    }
  }
  createWindows() {
    let asset = this._widget.assets?.getAssetByName("playlisteditor_inventory_subwindow_play_preview");
    let subWindow = this._widget.windowManager?.buildFromXML(asset?.content);
    if (subWindow != null) {
      this._windows.add(MusicInventoryStatusView.PREVIEW_PLAYING, subWindow);
      this._previewPlayTrackName = subWindow.getChildByName("preview_play_track_name");
      this._previewPlayAuthorName = subWindow.getChildByName("preview_play_author_name");
      subWindow
        .getChildByName("stop_preview_button")
        ?.addEventListener(WindowMouseEvent.CLICK, this.onStopPreviewClicked);
      this.setPreviewPlayingBackgroundImage(
        this._widget.getImageGalleryAssetBitmap(PlayListEditorWidgetAssetsEnum.PREVIEW_BACKGROUND_LOADABLE_ASSET),
      );
      this.assignAssetByNameToElement("jb_icon_disc", subWindow.getChildByName("song_name_icon_bitmap"));
      this.assignAssetByNameToElement("jb_icon_composer", subWindow.getChildByName("author_name_icon_bitmap"));
    }
    asset = this._widget.assets?.getAssetByName("playlisteditor_inventory_subwindow_get_more_music");
    subWindow = this._widget.windowManager?.buildFromXML(asset?.content);
    if (subWindow != null) {
      this._windows.add(MusicInventoryStatusView.BUY_MORE, subWindow);
      subWindow
        .getChildByName("open_catalog_button")
        ?.addEventListener(WindowMouseEvent.CLICK, this.onOpenCatalogButtonClicked);
      this.setGetMoreMusicBackgroundImage(
        this._widget.getImageGalleryAssetBitmap(
          PlayListEditorWidgetAssetsEnum.GET_MORE_MUSIC_BACKGROUND_LOADABLE_ASSET,
        ),
      );
    }
  }
  blitBackgroundImage(viewName, elementName, bitmapData) {
    let childByName = (this._windows.getValue(viewName) ?? null)?.getChildByName(elementName);
    if (childByName == null || bitmapData == null) return;
    let bitmapData2 = new BitmapData(childByName.width, childByName.height, false, 4294967295);
    bitmapData2.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(0, 0));
    childByName.bitmap = bitmapData2;
  }
  assignAssetByNameToElement(assetName, bitmapWrapperController) {
    let content = this._widget.assets?.getAssetByName(assetName)?.content;
    if (bitmapWrapperController != null && content != null) {
      bitmapWrapperController.bitmap = content.clone();
    }
  }
  onOpenCatalogButtonClicked = __name((event) => {
    this._widget.openSongDiskShopCataloguePage();
  }, "onOpenCatalogButtonClicked");
  onStopPreviewClicked = __name((event) => {
    this._widget.stopUserSong();
  }, "onStopPreviewClicked");
};
