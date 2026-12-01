var ItemPopupCtrl = class ItemPopupCtrl {
  constructor(e, t, r, a) {
    this._popupWindow = e;
    this._assets = t;
    this._windowManager = r;
    this._inventory = a;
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
  _displayTimerListener = __name((e) => this.onDisplayTimer(e), "_displayTimerListener");
  _hideTimerListener = __name((e) => this.onHideTimer(e), "_hideTimerListener");
  _extraDataLoadedListener = __name((e) => this.onExtraDataLoaded(e), "_extraDataLoadedListener");
  _extImageLoadedListener = __name((e) => this.onExtImageLoaded(e), "_extImageLoadedListener");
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
  updateContent(e, t, r = null, a = null, s = null, o = ItemPopupCtrl.LOCATION_RIGHT, d = false) {
    if (this._popupWindow == null || e == null || this._popupWindow.windowIsChild(e)) return;
    if (r == null) {
      r = new BitmapData(1, 1, true, 16777215);
    }
    if (this._parent != null) {
      this._parent.removeChild(this._popupWindow);
    }
    this._parent = e;
    this._popupLocation = o;
    this._loadingExtraData = false;
    let c = this._popupWindow.findChildByName("item_name_text");
    if (c != null) {
      c.caption = t;
    }
    let f = this._popupWindow.findChildByName("nft_image");
    let l = this._popupWindow.findChildByName("nft_overlay_icon");
    let b = this._popupWindow.findChildByName("unique_item_overlay_widget");
    let _ = this._popupWindow.findChildByName("item_image");
    let u = f?.widget;
    if (a != null) {
      if (f != null) {
        f.visible = true;
      }
      if (l != null) {
        l.visible = true;
      }
      if (b != null) {
        b.visible = false;
      }
      if (_ != null) {
        _.visible = false;
      }
      if (u != null) {
        u.productInfo = a;
      }
      if (f != null) {
        this._popupWindow.height = f.bottom + 28;
      }
      return;
    }
    if (f != null) {
      f.visible = false;
    }
    u?.clearPreviewer();
    if (l != null) {
      l.visible = false;
    }
    if (_ != null) {
      _.visible = true;
    }
    if (d && this._inventory != null && _ != null) {
      if (b != null) {
        b.visible = false;
      }
      _.bitmap = new BitmapData(1, 1, true, 16777215);
      if (s != null) {
        this._loadingExtraData = true;
        let m = s.getJSONValue("id");
        if (!StringUtil.isBlank(m)) this.loadExtraData(m);
        else {
          let v = s.getJSONValue("w");
          if (!StringUtil.isBlank(v)) {
            let w = this._inventory.getProperty("stories.image_url_base") + v;
            this.loadImage(w);
          }
        }
      }
      return;
    }
    let p = new BitmapData(
      Math.min(ItemPopupCtrl.IMAGE_MAX_WIDTH, r.width),
      Math.min(ItemPopupCtrl.IMAGE_MAX_HEIGHT, r.height),
      true,
      16777215,
    );
    p.copyPixels(r, new FlashRectangle(0, 0, p.width, p.height), new FlashPoint(0, 0), null, null, true);
    if (_ != null) {
      _.bitmap = p;
      _.width = _.bitmap.width;
      _.height = _.bitmap.height;
      _.x = (this._popupWindow.width - _.width) / 2;
      this._popupWindow.height = _.bottom + 10;
    }
    if (s != null && s.uniqueSerialNumber > 0 && b != null) {
      let m = b.widget;
      if (m != null) {
        m.serialNumber = s.uniqueSerialNumber;
        m.seriesSize = s.uniqueSeriesSize;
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
    let r = new URLLoader();
    r.addEventListener(FlashEvent.COMPLETE, this._extraDataLoadedListener);
    r.load(new URLRequest(t));
  }
  onExtraDataLoaded(e) {
    let t = e.target;
    let r = typeof t?.data == "string" ? t.data : "";
    t?.removeEventListener(FlashEvent.COMPLETE, this._extraDataLoadedListener);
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
    let t = new BitmapFileLoader("image/png");
    t.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this._extImageLoadedListener);
    t.load(new URLRequest(e));
  }
  onExtImageLoaded(e) {
    if (this._popupWindow == null || !this._loadingExtraData || this._assets == null) return;
    let t = e.target;
    let r = this._popupWindow.findChildByName("item_image");
    if (t == null || r == null) return;
    t.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this._extImageLoadedListener);
    let a = new PngBitmapDataDecoder().decode(t.bytes);
    let s = new BitmapData(
      Math.min(ItemPopupCtrl.IMAGE_MAX_WIDTH, a.width),
      Math.min(ItemPopupCtrl.IMAGE_MAX_HEIGHT, a.height),
      true,
      16777215,
    );
    let o = ItemPopupCtrl.IMAGE_MAX_WIDTH / Math.max(1, a.width);
    let d = new FlashMatrix();
    d.scale(o, o);
    s.draw(a, d);
    r.bitmap = s;
    r.width = r.bitmap.width;
    r.height = r.bitmap.height;
    r.x = (this._popupWindow.width - r.width) / 2;
    this._popupWindow.height = r.bottom + 10;
  }
  refreshArrow(e = ItemPopupCtrl.LOCATION_RIGHT) {
    if (this._popupWindow == null || this._popupWindow.disposed) return;
    let t = this._popupWindow.findChildByName("arrow_pointer");
    if (!(t == null || this._arrowLeftBitmap == null || this._arrowRightBitmap == null)) {
      switch (e) {
        case ItemPopupCtrl.LOCATION_LEFT:
          t.bitmap = this._arrowRightBitmap.clone();
          t.width = this._arrowRightBitmap.width;
          t.height = this._arrowRightBitmap.height;
          t.y = (this._popupWindow.height - this._arrowRightBitmap.height) / 2;
          t.x = this._popupWindow.width - 1;
          break;
        case ItemPopupCtrl.LOCATION_RIGHT:
        default:
          t.bitmap = this._arrowLeftBitmap.clone();
          t.width = this._arrowLeftBitmap.width;
          t.height = this._arrowLeftBitmap.height;
          t.y = (this._popupWindow.height - this._arrowLeftBitmap.height) / 2;
          t.x = -1 * this._arrowLeftBitmap.width + 1;
          break;
      }
      t.invalidate();
    }
  }
  onDisplayTimer(e) {
    this.show();
  }
  onHideTimer(e) {
    this.hide();
  }
};
