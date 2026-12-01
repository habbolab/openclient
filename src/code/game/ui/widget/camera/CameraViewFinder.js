var CameraViewFinder = class CameraViewFinder {
  constructor(e) {
    this._widget = e;
    for (
      this.openViewFinder(), this._activeSlotIndex = 0;
      this._activeSlotIndex < CameraViewFinder.NUMBER_OF_SLOTS;
      this._activeSlotIndex++
    )
      this.clearCurrentSlot(true);
    this._activeSlotIndex = 0;
    if (this.getFromMemoryCache()) {
      let r = this._window?.findChildByName("slot_container");
      if (r != null) {
        r.visible = true;
      }
    }
    this.setMode(false);
    this.setActiveSlot(0);
    this._flash = this._window?.findChildByName("flash");
    if (this._flash != null) {
      this._flash.bitmap = new BitmapData(
        Math.max(1, this._flash.width),
        Math.max(1, this._flash.height),
        false,
        16777215,
      );
      this._flash.visible = false;
    }
  }
  static {
    __name(this, "CameraViewFinder");
  }
  static FLASH_DURATION_MSEC = 350;
  static NUMBER_OF_SLOTS = 5;
  static _cameraFullAlertShown = false;
  static _shotImages = new Array(CameraViewFinder.NUMBER_OF_SLOTS).fill(null);
  static _renderRoomMessages = new Array(CameraViewFinder.NUMBER_OF_SLOTS).fill(null);
  _window = null;
  _imageWrapper = null;
  _flash = null;
  _imageWidth = 0;
  _imageHeight = 0;
  _previewImageMode = false;
  _activeSlotIndex = 0;
  _flashStartTime = 0;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._widget?.component?.context.removeUpdateReceiver(this);
      this._flash = null;
      this._imageWrapper = null;
      this._window?.dispose();
      this._window = null;
      this._widget = null;
      this._disposed = true;
    }
  }
  update(e) {
    if (this._previewImageMode || this._imageWrapper == null || this._widget == null) return;
    if (this._imageWrapper.bitmap == null) {
      this._imageWrapper.bitmap = new BitmapData(
        Math.max(1, this._imageWidth),
        Math.max(1, this._imageHeight),
        false,
        0,
      );
    }
    this._imageWrapper.bitmap.fillRect(
      this._imageWrapper.bitmap.rect,
      this._widget.handler.roomDesktop?.roomBackgroundColor ?? 0,
    );
    let t = new FlashMatrix();
    let r = this.getViewPort();
    t.translate(-r.x, -r.y);
    this._widget.snapShotRoomCanvas(this._imageWrapper.bitmap, t, false);
    this._imageWrapper.invalidate();
    if (this._flashStartTime > 0) {
      this.updateFlash();
    }
  }
  getViewPort() {
    let e = new FlashPoint();
    this._imageWrapper?.getGlobalPosition(e);
    return new FlashRectangle(e.x, e.y, this._imageWrapper?.width ?? 0, this._imageWrapper?.height ?? 0);
  }
  toggleVisible(e) {
    if (this._window?.visible) {
      this.hide();
      return;
    }
    this._widget?.handler.containerRef?.habboTracking?.trackEventLog("Stories", "camera", "stories.camera.opened", e);
    this.show();
    this.setMode(false);
  }
  show() {
    if (!(this._window == null || this._widget == null)) {
      this._window.visible = true;
      this._window.center();
      this._widget.component?.context.registerUpdateReceiver(this, 100);
    }
  }
  hide() {
    if (this._window != null) {
      this._window.visible = false;
    }
    this._widget?.component?.context.removeUpdateReceiver(this);
  }
  getRenderRoomMessage() {
    return CameraViewFinder._renderRoomMessages[this._activeSlotIndex] ?? null;
  }
  updateFlash() {
    if (this._flash == null) return;
    this._flash.visible = true;
    let e = Date.now() - this._flashStartTime;
    let t = (CameraViewFinder.FLASH_DURATION_MSEC - e) / CameraViewFinder.FLASH_DURATION_MSEC;
    this._flash.blend = Math.max(0, t);
    if (e > CameraViewFinder.FLASH_DURATION_MSEC) {
      this._flashStartTime = 0;
      this._flash.visible = false;
    }
  }
  openViewFinder() {
    if (!(this._window != null || this._widget == null)) {
      this._window = this._widget.getXmlWindow("camera_interface");
      this._window?.center();
      if (this._window != null) {
        this._window.visible = false;
        this._window.procedure = this.windowProcedure;
      }
      this._imageWrapper = this._window?.findChildByName("image");
      this._imageWidth = this._imageWrapper?.width ?? 0;
      this._imageHeight = this._imageWrapper?.height ?? 0;
      if (this._imageWrapper != null) {
        this._imageWrapper.visible = true;
      }
    }
  }
  windowProcedure = __name((e, t) => {
    if (t.name === "button_release") {
      let r = this._window?.findChildByName("release_bitmap");
      switch (e.type) {
        case WindowMouseEvent.DOWN:
          if (r) {
            r.assetUri = "camera_camera_btn_down";
          }
          break;
        case WindowMouseEvent.UP:
        case WindowMouseEvent.OVER:
          if (r) {
            r.assetUri = "camera_cam_btn_hi";
          }
          break;
        case WindowMouseEvent.OUT:
          if (r) {
            r.assetUri = "camera_camera_btn";
          }
          break;
      }
    }
    if (!(e.type !== WindowMouseEvent.CLICK || this._widget == null)) {
      switch (t.name) {
        case "header_button_close":
          this.hide();
          return;
        case "button_editor":
          this.hide();
          this._widget.editPhoto(
            this._imageWrapper?.bitmap?.clone() ??
              new BitmapData(Math.max(1, this._imageWidth), Math.max(1, this._imageHeight), false, 0),
          );
          return;
        case "delete_photo_button":
          this.clearCurrentSlot();
          this.setMode(false);
          return;
        case "header_button_help":
          this._widget.component?.context.createLinkEvent("habbopages/camera");
          return;
        case "button_release":
          if (this._previewImageMode) {
            this.setMode(false);
            return;
          }
          this._widget.triggetCameraShutterSound();
          {
            let r = this._widget.handler.collectPhotoData();
            if (r != null && r.isSendable()) {
              CameraViewFinder._renderRoomMessages[this._activeSlotIndex] = r;
              this.addToCurrentSlot(
                this._imageWrapper?.bitmap?.clone() ??
                  new BitmapData(Math.max(1, this._imageWidth), Math.max(1, this._imageHeight), false, 0),
              );
              this._flashStartTime = Date.now();
              this._widget.handler.containerRef?.habboTracking?.trackEventLog(
                "Stories",
                "camera",
                "stories.photo.taken",
              );
              let a = this._window?.findChildByName("slot_container");
              if (a != null) {
                a.visible = true;
              }
            } else
              this._widget.windowManager?.alert("${generic.alert.title}", "${camera.alert.too_much_stuff}", 0, null);
          }
          return;
      }
      if (t.name.indexOf("cameraButton_") !== -1) {
        let r = Number.parseInt(t.name.charAt(t.name.length - 1) ?? "0", 10);
        let a = CameraViewFinder._shotImages[r] ?? null;
        if (a?.isEmpty !== false || a.image == null) {
          this.setActiveSlot(r);
          this.setMode(false);
          return;
        }
        if (this._imageWrapper != null) {
          this._imageWrapper.bitmap = a.image.clone();
        }
        this.setMode(true);
        this.setActiveSlot(r);
        return;
      }
      if (t.name.indexOf("chooseSlotButton_") !== -1) {
        let r = Number.parseInt(t.name.charAt(t.name.length - 1) ?? "0", 10);
        if (CameraViewFinder._shotImages.length >= r) {
          this.setActiveSlot(r);
          this.setMode(false);
        }
      }
    }
  }, "windowProcedure");
  setActiveSlot(e) {
    let t = this._window?.findChildByName(`slotImage_${this._activeSlotIndex}`);
    if (t) {
      t.assetUri = "camera_arrow_gray";
    }
    this._activeSlotIndex = e;
    let r = this._window?.findChildByName(`slotImage_${this._activeSlotIndex}`);
    if (r) {
      r.assetUri = "camera_arrow_green";
    }
    let a = this._window?.findChildByName("photo_border");
    let s = this._window?.findChildByName(`cameraButton_${this._activeSlotIndex}`);
    if (a != null && s != null) {
      a.x = s.x - 1 + (s.parent?.x ?? 0);
      a.y = s.y - 3 + (s.parent?.y ?? 0);
      a.visible = true;
      let o = this._window?.findChildByName("delete_photo_button");
      if (o != null) {
        o.y = a.y;
        o.x = a.right - o.width;
      }
    }
  }
  setMode(e) {
    this._previewImageMode = e;
    let t = this._window?.findChildByName("button_editor");
    let r = this._window?.findChildByName("camera_crosshair");
    let a = this._window?.findChildByName("photo_date");
    let s = this._window?.findChildByName("photo_roomname");
    let o = this._window?.findChildByName("buyButtonBg");
    let d = this._window?.findChildByName("delete_photo_button");
    if (a != null) {
      a.visible = false;
    }
    if (s != null) {
      s.visible = false;
    }
    if (r) {
      r.visible = !e;
    }
    if (d) {
      d.visible = e;
    }
    if (t) {
      t.visible = e;
    }
    if (o) {
      o.visible = e;
    }
  }
  getFromMemoryCache() {
    let e = false;
    for (let t = 0; t < CameraViewFinder._shotImages.length; t++) {
      let r = CameraViewFinder._shotImages[t];
      if (r?.isEmpty === false && r.image != null) {
        this.drawImageToSlot(t, r);
        e = true;
      }
    }
    return e;
  }
  drawImageToSlot(e, t) {
    let r = this._window?.findChildByName(`cameraSlot_${e}`);
    if (r == null || t.image == null) return;
    r.bitmap = new BitmapData(Math.max(1, r.width), Math.max(1, r.height), false, 0);
    let a = (r.width - 2) / this._imageWidth;
    let s = new FlashMatrix();
    s.scale(a, a);
    s.tx = 1;
    s.ty = 1;
    r.bitmap.draw(t.image, s, null, null, null, true);
  }
  findNextEmptySlotIndex() {
    for (let e = 0; e < CameraViewFinder._shotImages.length; e++)
      if (CameraViewFinder._shotImages[e]?.isEmpty !== false) return e;
    return -1;
  }
  clearCurrentSlot(e = false) {
    let t = CameraViewFinder._shotImages[this._activeSlotIndex] ?? null;
    if (e && t?.isEmpty === false) return;
    CameraViewFinder._shotImages[this._activeSlotIndex] = null;
    CameraViewFinder._renderRoomMessages[this._activeSlotIndex] = null;
    this.addToCurrentSlot(new BitmapData(320, 320, false, 13816530), true);
    let r = CameraViewFinder._shotImages[this._activeSlotIndex] ?? null;
    if (this._imageWrapper != null && r?.image != null) {
      this._imageWrapper.bitmap = r.image.clone();
    }
    this.setMode(false);
  }
  addToCurrentSlot(e, t = false, r = false) {
    let a = new CameraSlotData();
    a.image = e;
    if (t) {
      a.isEmpty = true;
    } else {
      a.setDate(new Date());
      a.isEmpty = false;
    }
    if ((!r && !t) || CameraViewFinder._shotImages[this._activeSlotIndex] == null) {
      CameraViewFinder._shotImages[this._activeSlotIndex] = a;
    }
    this.drawImageToSlot(this._activeSlotIndex, a);
    if (!t) {
      let s = this.findNextEmptySlotIndex();
      if (s >= 0) {
        this.setActiveSlot(s);
      } else {
        if (!CameraViewFinder._cameraFullAlertShown && !r) {
          this._widget?.windowManager?.alert(
            this._widget?.localizations?.getLocalization("camera.full.header", "camera.full.header") ?? "",
            this._widget?.localizations?.getLocalization("camera.full.body", "camera.full.body") ?? "",
            0,
            null,
          );
          CameraViewFinder._cameraFullAlertShown = true;
        }
      }
    }
  }
};
