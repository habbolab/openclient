var ItemPopupCtrl = class ItemPopupCtrl {
  constructor(popupWindow, assets, windowManager, inventory) {
    this._popupWindow = popupWindow;
    this._assets = assets;
    this._windowManager = windowManager;
    this._inventory = inventory;
    if (this._popupWindow == null || this._assets == null) throw new Error("Null pointers passed as argument!");
    this._popupWindow.visible = false;
    this._openDelayTimer.addEventListener(TimerEvent.TIMER, this._displayTimerListener);
    this._hideDelayTimer.addEventListener(TimerEvent.TIMER, this._hideTimerListener);
    let s = this._assets.getAssetByName("popup_arrow_right_png");
    if (s?.content instanceof BitmapData) {
      this._arrowRightBitmap = s.content;
    }
    s = this._assets.getAssetByName("popup_arrow_left_png");
    if (s?.content instanceof BitmapData) {
      this._arrowLeftBitmap = s.content;
    }
  }
  static {
    __name(this, "ItemPopupCtrl");
  }
  static LOCATION_LEFT = 1;
  static LOCATION_RIGHT = 2;
  static BOUNDS_MARGIN = -5;
  static OPEN_DELAY_MS = 250;
  static CLOSE_DELAY_MS = 100;
  static IMAGE_MAX_WIDTH = 180;
  static IMAGE_MAX_HEIGHT = 200;
  _openDelayTimer = new Timer(ItemPopupCtrl.OPEN_DELAY_MS, 1);
  _hideDelayTimer = new Timer(ItemPopupCtrl.CLOSE_DELAY_MS, 1);
  _displayTimerListener = __name((event) => this.onDisplayTimer(event), "_displayTimerListener");
  _hideTimerListener = __name((event) => this.onHideTimer(event), "_hideTimerListener");
  _extraDataLoadedListener = __name((event) => this.onExtraDataLoaded(event), "_extraDataLoadedListener");
  _extImageLoadedListener = __name((event) => this.onExtImageLoaded(event), "_extImageLoadedListener");
  _parent = null;
  _popupLocation = ItemPopupCtrl.LOCATION_RIGHT;
  _arrowLeftBitmap = null;
  _arrowRightBitmap = null;
  _loadingExtraData = false;
  dispose() {
    this._openDelayTimer.removeEventListener(TimerEvent.TIMER, this._displayTimerListener);
    this._openDelayTimer.stop();
    this._hideDelayTimer.removeEventListener(TimerEvent.TIMER, this._hideTimerListener);
    this._hideDelayTimer.stop();
    this._popupWindow = null;
    this._parent = null;
    this._assets = null;
    this._arrowLeftBitmap = null;
    this._arrowRightBitmap = null;
  }
  updateContent(
    parent,
    t,
    bitmapData = null,
    productDisplayInfo = null,
    stuffData = null,
    popupLocation = ItemPopupCtrl.LOCATION_RIGHT,
    d = false,
  ) {
    if (this._popupWindow == null || parent == null || this._popupWindow.windowIsChild(parent)) return;
    if (bitmapData == null) {
      bitmapData = new BitmapData(1, 1, true, 16777215);
    }
    if (this._parent != null) {
      this._parent.removeChild(this._popupWindow);
    }
    this._parent = parent;
    this._popupLocation = popupLocation;
    this._loadingExtraData = false;
    let childByName = this._popupWindow.findChildByName("item_name_text");
    if (childByName != null) {
      childByName.caption = t;
    }
    let childByName2 = this._popupWindow.findChildByName("nft_image");
    let childByName3 = this._popupWindow.findChildByName("nft_overlay_icon");
    let b = this._popupWindow.findChildByName("unique_item_overlay_widget");
    let _ = this._popupWindow.findChildByName("item_image");
    let widget = childByName2?.widget;
    if (productDisplayInfo != null) {
      if (childByName2 != null) {
        childByName2.visible = true;
      }
      if (childByName3 != null) {
        childByName3.visible = true;
      }
      if (b != null) {
        b.visible = false;
      }
      if (_ != null) {
        _.visible = false;
      }
      if (widget != null) {
        widget.productInfo = productDisplayInfo;
      }
      if (childByName2 != null) {
        this._popupWindow.height = childByName2.bottom + 28;
      }
      return;
    }
    if (childByName2 != null) {
      childByName2.visible = false;
    }
    widget?.clearPreviewer();
    if (childByName3 != null) {
      childByName3.visible = false;
    }
    if (_ != null) {
      _.visible = true;
    }
    if (d && this._inventory != null && _ != null) {
      if (b != null) {
        b.visible = false;
      }
      _.bitmap = new BitmapData(1, 1, true, 16777215);
      if (stuffData != null) {
        this._loadingExtraData = true;
        let jsonValue = stuffData.getJSONValue("id");
        if (!StringUtil.isBlank(jsonValue)) this.loadExtraData(jsonValue);
        else {
          let jsonValue = stuffData.getJSONValue("w");
          if (!StringUtil.isBlank(jsonValue)) {
            let w = this._inventory.getProperty("stories.image_url_base") + jsonValue;
            this.loadImage(w);
          }
        }
      }
      return;
    }
    let bitmapData2 = new BitmapData(
      Math.min(ItemPopupCtrl.IMAGE_MAX_WIDTH, bitmapData.width),
      Math.min(ItemPopupCtrl.IMAGE_MAX_HEIGHT, bitmapData.height),
      true,
      16777215,
    );
    bitmapData2.copyPixels(
      bitmapData,
      new FlashRectangle(0, 0, bitmapData2.width, bitmapData2.height),
      new FlashPoint(0, 0),
      null,
      null,
      true,
    );
    if (_ != null) {
      _.bitmap = bitmapData2;
      _.width = _.bitmap.width;
      _.height = _.bitmap.height;
      _.x = (this._popupWindow.width - _.width) / 2;
      this._popupWindow.height = _.bottom + 10;
    }
    if (stuffData != null && stuffData.uniqueSerialNumber > 0 && b != null) {
      let widget = b.widget;
      if (widget != null) {
        widget.serialNumber = stuffData.uniqueSerialNumber;
        widget.seriesSize = stuffData.uniqueSeriesSize;
      }
    } else if (b != null) {
      b.visible = false;
    }
  }
  show() {
    this._hideDelayTimer.reset();
    this._openDelayTimer.reset();
    if (!(this._parent == null || this._popupWindow == null)) {
      switch (
        ((this._popupWindow.visible = true),
        this._parent.addChild(this._popupWindow),
        this.refreshArrow(this._popupLocation),
        this._popupLocation)
      ) {
        case ItemPopupCtrl.LOCATION_LEFT:
          this._popupWindow.x = -1 * this._popupWindow.width - ItemPopupCtrl.BOUNDS_MARGIN;
          break;
        case ItemPopupCtrl.LOCATION_RIGHT:
        default:
          this._popupWindow.x = this._parent.width + ItemPopupCtrl.BOUNDS_MARGIN;
          break;
      }
      this._popupWindow.y = (this._parent.height - this._popupWindow.height) / 2;
    }
  }
  hide() {
    if (this._popupWindow != null) {
      this._popupWindow.visible = false;
      this._hideDelayTimer.reset();
      this._openDelayTimer.reset();
      if (this._parent != null) {
        this._parent.removeChild(this._popupWindow);
      }
    }
  }
  showDelayed() {
    this._hideDelayTimer.reset();
    this._openDelayTimer.reset();
    this._openDelayTimer.start();
  }
  hideDelayed() {
    this._hideDelayTimer.reset();
    this._openDelayTimer.reset();
    this._hideDelayTimer.start();
  }
  loadExtraData(e) {
    if (this._inventory == null) return;
    let t = this._inventory.getProperty("extra_data_service_url") + e;
    let urlLoader = new URLLoader();
    urlLoader.addEventListener(FlashEvent.COMPLETE, this._extraDataLoadedListener);
    urlLoader.load(new URLRequest(t));
  }
  onExtraDataLoaded(event) {
    let target = event.target;
    let r = typeof target?.data == "string" ? target.data : "";
    target?.removeEventListener(FlashEvent.COMPLETE, this._extraDataLoadedListener);
    if (!(!this._loadingExtraData || StringUtil.isBlank(r)))
      try {
        let a = JSON.parse(r);
        let s = typeof a.url == "string" ? a.url : "";
        if (!StringUtil.isBlank(s)) {
          this.loadImage(s);
        }
      } catch {
        return;
      }
  }
  loadImage(e) {
    if (StringUtil.isBlank(e)) return;
    let bitmapFileLoader = new BitmapFileLoader("image/png");
    bitmapFileLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this._extImageLoadedListener);
    bitmapFileLoader.load(new URLRequest(e));
  }
  onExtImageLoaded(assetLoaderEvent) {
    if (this._popupWindow == null || !this._loadingExtraData || this._assets == null) return;
    let target = assetLoaderEvent.target;
    let childByName = this._popupWindow.findChildByName("item_image");
    if (target == null || childByName == null) return;
    target.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this._extImageLoadedListener);
    let a = new PngBitmapDataDecoder().decode(target.bytes);
    let bitmapData = new BitmapData(
      Math.min(ItemPopupCtrl.IMAGE_MAX_WIDTH, a.width),
      Math.min(ItemPopupCtrl.IMAGE_MAX_HEIGHT, a.height),
      true,
      16777215,
    );
    let o = ItemPopupCtrl.IMAGE_MAX_WIDTH / Math.max(1, a.width);
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(o, o);
    bitmapData.draw(a, flashMatrix);
    childByName.bitmap = bitmapData;
    childByName.width = childByName.bitmap.width;
    childByName.height = childByName.bitmap.height;
    childByName.x = (this._popupWindow.width - childByName.width) / 2;
    this._popupWindow.height = childByName.bottom + 10;
  }
  refreshArrow(e = ItemPopupCtrl.LOCATION_RIGHT) {
    if (this._popupWindow == null || this._popupWindow.disposed) return;
    let childByName = this._popupWindow.findChildByName("arrow_pointer");
    if (!(childByName == null || this._arrowLeftBitmap == null || this._arrowRightBitmap == null)) {
      switch (e) {
        case ItemPopupCtrl.LOCATION_LEFT:
          childByName.bitmap = this._arrowRightBitmap.clone();
          childByName.width = this._arrowRightBitmap.width;
          childByName.height = this._arrowRightBitmap.height;
          childByName.y = (this._popupWindow.height - this._arrowRightBitmap.height) / 2;
          childByName.x = this._popupWindow.width - 1;
          break;
        case ItemPopupCtrl.LOCATION_RIGHT:
        default:
          childByName.bitmap = this._arrowLeftBitmap.clone();
          childByName.width = this._arrowLeftBitmap.width;
          childByName.height = this._arrowLeftBitmap.height;
          childByName.y = (this._popupWindow.height - this._arrowLeftBitmap.height) / 2;
          childByName.x = -1 * this._arrowLeftBitmap.width + 1;
          break;
      }
      childByName.invalidate();
    }
  }
  onDisplayTimer(timerEvent) {
    this.show();
  }
  onHideTimer(timerEvent) {
    this.hide();
  }
};
