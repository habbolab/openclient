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
    let arrowAsset = this._assets.getAssetByName("popup_arrow_right_png");
    if (arrowAsset?.content instanceof BitmapData) {
      this._arrowRightBitmap = arrowAsset.content;
    }
    arrowAsset = this._assets.getAssetByName("popup_arrow_left_png");
    if (arrowAsset?.content instanceof BitmapData) {
      this._arrowLeftBitmap = arrowAsset.content;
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
    itemName,
    bitmapData = null,
    productDisplayInfo = null,
    stuffData = null,
    popupLocation = ItemPopupCtrl.LOCATION_RIGHT,
    loadExternalImage = false,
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
    let itemNameText = this._popupWindow.findChildByName("item_name_text");
    if (itemNameText != null) {
      itemNameText.caption = itemName;
    }
    let nftImage = this._popupWindow.findChildByName("nft_image");
    let nftOverlayIcon = this._popupWindow.findChildByName("nft_overlay_icon");
    let uniqueOverlay = this._popupWindow.findChildByName("unique_item_overlay_widget");
    let itemImage = this._popupWindow.findChildByName("item_image");
    let widget = nftImage?.widget;
    if (productDisplayInfo != null) {
      if (nftImage != null) {
        nftImage.visible = true;
      }
      if (nftOverlayIcon != null) {
        nftOverlayIcon.visible = true;
      }
      if (uniqueOverlay != null) {
        uniqueOverlay.visible = false;
      }
      if (itemImage != null) {
        itemImage.visible = false;
      }
      if (widget != null) {
        widget.productInfo = productDisplayInfo;
      }
      if (nftImage != null) {
        this._popupWindow.height = nftImage.bottom + 28;
      }
      return;
    }
    if (nftImage != null) {
      nftImage.visible = false;
    }
    widget?.clearPreviewer();
    if (nftOverlayIcon != null) {
      nftOverlayIcon.visible = false;
    }
    if (itemImage != null) {
      itemImage.visible = true;
    }
    if (loadExternalImage && this._inventory != null && itemImage != null) {
      if (uniqueOverlay != null) {
        uniqueOverlay.visible = false;
      }
      itemImage.bitmap = new BitmapData(1, 1, true, 16777215);
      if (stuffData != null) {
        this._loadingExtraData = true;
        let jsonValue = stuffData.getJSONValue("id");
        if (!StringUtil.isBlank(jsonValue)) this.loadExtraData(jsonValue);
        else {
          let jsonValue = stuffData.getJSONValue("w");
          if (!StringUtil.isBlank(jsonValue)) {
            let imageUrl = this._inventory.getProperty("stories.image_url_base") + jsonValue;
            this.loadImage(imageUrl);
          }
        }
      }
      return;
    }
    let scaledBitmapData = new BitmapData(
      Math.min(ItemPopupCtrl.IMAGE_MAX_WIDTH, bitmapData.width),
      Math.min(ItemPopupCtrl.IMAGE_MAX_HEIGHT, bitmapData.height),
      true,
      16777215,
    );
    scaledBitmapData.copyPixels(
      bitmapData,
      new FlashRectangle(0, 0, scaledBitmapData.width, scaledBitmapData.height),
      new FlashPoint(0, 0),
      null,
      null,
      true,
    );
    if (itemImage != null) {
      itemImage.bitmap = scaledBitmapData;
      itemImage.width = itemImage.bitmap.width;
      itemImage.height = itemImage.bitmap.height;
      itemImage.x = (this._popupWindow.width - itemImage.width) / 2;
      this._popupWindow.height = itemImage.bottom + 10;
    }
    if (stuffData != null && stuffData.uniqueSerialNumber > 0 && uniqueOverlay != null) {
      let widget = uniqueOverlay.widget;
      if (widget != null) {
        widget.serialNumber = stuffData.uniqueSerialNumber;
        widget.seriesSize = stuffData.uniqueSeriesSize;
      }
    } else if (uniqueOverlay != null) {
      uniqueOverlay.visible = false;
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
  loadExtraData(extraDataId) {
    if (this._inventory == null) return;
    let url = this._inventory.getProperty("extra_data_service_url") + extraDataId;
    let urlLoader = new URLLoader();
    urlLoader.addEventListener(FlashEvent.COMPLETE, this._extraDataLoadedListener);
    urlLoader.load(new URLRequest(url));
  }
  onExtraDataLoaded(event) {
    let target = event.target;
    let data = typeof target?.data == "string" ? target.data : "";
    target?.removeEventListener(FlashEvent.COMPLETE, this._extraDataLoadedListener);
    if (!(!this._loadingExtraData || StringUtil.isBlank(data)))
      try {
        let extraData = JSON.parse(data);
        let imageUrl = typeof extraData.url == "string" ? extraData.url : "";
        if (!StringUtil.isBlank(imageUrl)) {
          this.loadImage(imageUrl);
        }
      } catch {
        return;
      }
  }
  loadImage(imageUrl) {
    if (StringUtil.isBlank(imageUrl)) return;
    let bitmapFileLoader = new BitmapFileLoader("image/png");
    bitmapFileLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this._extImageLoadedListener);
    bitmapFileLoader.load(new URLRequest(imageUrl));
  }
  onExtImageLoaded(assetLoaderEvent) {
    if (this._popupWindow == null || !this._loadingExtraData || this._assets == null) return;
    let target = assetLoaderEvent.target;
    let itemImage = this._popupWindow.findChildByName("item_image");
    if (target == null || itemImage == null) return;
    target.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this._extImageLoadedListener);
    let image = new PngBitmapDataDecoder().decode(target.bytes);
    let bitmapData = new BitmapData(
      Math.min(ItemPopupCtrl.IMAGE_MAX_WIDTH, image.width),
      Math.min(ItemPopupCtrl.IMAGE_MAX_HEIGHT, image.height),
      true,
      16777215,
    );
    let scale = ItemPopupCtrl.IMAGE_MAX_WIDTH / Math.max(1, image.width);
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(scale, scale);
    bitmapData.draw(image, flashMatrix);
    itemImage.bitmap = bitmapData;
    itemImage.width = itemImage.bitmap.width;
    itemImage.height = itemImage.bitmap.height;
    itemImage.x = (this._popupWindow.width - itemImage.width) / 2;
    this._popupWindow.height = itemImage.bottom + 10;
  }
  refreshArrow(popupLocation = ItemPopupCtrl.LOCATION_RIGHT) {
    if (this._popupWindow == null || this._popupWindow.disposed) return;
    let arrowPointer = this._popupWindow.findChildByName("arrow_pointer");
    if (!(arrowPointer == null || this._arrowLeftBitmap == null || this._arrowRightBitmap == null)) {
      switch (popupLocation) {
        case ItemPopupCtrl.LOCATION_LEFT:
          arrowPointer.bitmap = this._arrowRightBitmap.clone();
          arrowPointer.width = this._arrowRightBitmap.width;
          arrowPointer.height = this._arrowRightBitmap.height;
          arrowPointer.y = (this._popupWindow.height - this._arrowRightBitmap.height) / 2;
          arrowPointer.x = this._popupWindow.width - 1;
          break;
        case ItemPopupCtrl.LOCATION_RIGHT:
        default:
          arrowPointer.bitmap = this._arrowLeftBitmap.clone();
          arrowPointer.width = this._arrowLeftBitmap.width;
          arrowPointer.height = this._arrowLeftBitmap.height;
          arrowPointer.y = (this._popupWindow.height - this._arrowLeftBitmap.height) / 2;
          arrowPointer.x = -1 * this._arrowLeftBitmap.width + 1;
          break;
      }
      arrowPointer.invalidate();
    }
  }
  onDisplayTimer(timerEvent) {
    this.show();
  }
  onHideTimer(timerEvent) {
    this.hide();
  }
};
