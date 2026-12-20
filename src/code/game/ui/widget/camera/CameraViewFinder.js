var CameraViewFinder = class CameraViewFinder {
  constructor(widget) {
    this._widget = widget;
    for (
      this.openViewFinder(), this._activeSlotIndex = 0;
      this._activeSlotIndex < CameraViewFinder.NUMBER_OF_SLOTS;
      this._activeSlotIndex++
    )
      this.clearCurrentSlot(true);
    this._activeSlotIndex = 0;
    if (this.getFromMemoryCache()) {
      let slotContainer = this._window?.findChildByName("slot_container");
      if (slotContainer != null) {
        slotContainer.visible = true;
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
  update(deltaTime) {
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
    let flashMatrix = new FlashMatrix();
    let viewPort = this.getViewPort();
    flashMatrix.translate(-viewPort.x, -viewPort.y);
    this._widget.snapShotRoomCanvas(this._imageWrapper.bitmap, flashMatrix, false);
    this._imageWrapper.invalidate();
    if (this._flashStartTime > 0) {
      this.updateFlash();
    }
  }
  getViewPort() {
    let flashPoint = new FlashPoint();
    this._imageWrapper?.getGlobalPosition(flashPoint);
    return new FlashRectangle(
      flashPoint.x,
      flashPoint.y,
      this._imageWrapper?.width ?? 0,
      this._imageWrapper?.height ?? 0,
    );
  }
  toggleVisible(trigger) {
    if (this._window?.visible) {
      this.hide();
      return;
    }
    this._widget?.handler.containerRef?.habboTracking?.trackEventLog(
      "Stories",
      "camera",
      "stories.camera.opened",
      trigger,
    );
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
    let elapsed = Date.now() - this._flashStartTime;
    let remainingRatio = (CameraViewFinder.FLASH_DURATION_MSEC - elapsed) / CameraViewFinder.FLASH_DURATION_MSEC;
    this._flash.blend = Math.max(0, remainingRatio);
    if (elapsed > CameraViewFinder.FLASH_DURATION_MSEC) {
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
  windowProcedure = __name((event, target) => {
    if (target.name === "button_release") {
      let releaseBitmap = this._window?.findChildByName("release_bitmap");
      switch (event.type) {
        case WindowMouseEvent.DOWN:
          if (releaseBitmap) {
            releaseBitmap.assetUri = "camera_camera_btn_down";
          }
          break;
        case WindowMouseEvent.UP:
        case WindowMouseEvent.OVER:
          if (releaseBitmap) {
            releaseBitmap.assetUri = "camera_cam_btn_hi";
          }
          break;
        case WindowMouseEvent.OUT:
          if (releaseBitmap) {
            releaseBitmap.assetUri = "camera_camera_btn";
          }
          break;
      }
    }
    if (!(event.type !== WindowMouseEvent.CLICK || this._widget == null)) {
      switch (target.name) {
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
            let photoData = this._widget.handler.collectPhotoData();
            if (photoData != null && photoData.isSendable()) {
              CameraViewFinder._renderRoomMessages[this._activeSlotIndex] = photoData;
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
              let slotContainer = this._window?.findChildByName("slot_container");
              if (slotContainer != null) {
                slotContainer.visible = true;
              }
            } else
              this._widget.windowManager?.alert("${generic.alert.title}", "${camera.alert.too_much_stuff}", 0, null);
          }
          return;
      }
      if (target.name.indexOf("cameraButton_") !== -1) {
        let slotIndex = Number.parseInt(target.name.charAt(target.name.length - 1) ?? "0", 10);
        let slotData = CameraViewFinder._shotImages[slotIndex] ?? null;
        if (slotData?.isEmpty !== false || slotData.image == null) {
          this.setActiveSlot(slotIndex);
          this.setMode(false);
          return;
        }
        if (this._imageWrapper != null) {
          this._imageWrapper.bitmap = slotData.image.clone();
        }
        this.setMode(true);
        this.setActiveSlot(slotIndex);
        return;
      }
      if (target.name.indexOf("chooseSlotButton_") !== -1) {
        let slotIndex = Number.parseInt(target.name.charAt(target.name.length - 1) ?? "0", 10);
        if (CameraViewFinder._shotImages.length >= slotIndex) {
          this.setActiveSlot(slotIndex);
          this.setMode(false);
        }
      }
    }
  }, "windowProcedure");
  setActiveSlot(activeSlotIndex) {
    let previousSlotImage = this._window?.findChildByName(`slotImage_${this._activeSlotIndex}`);
    if (previousSlotImage) {
      previousSlotImage.assetUri = "camera_arrow_gray";
    }
    this._activeSlotIndex = activeSlotIndex;
    let activeSlotImage = this._window?.findChildByName(`slotImage_${this._activeSlotIndex}`);
    if (activeSlotImage) {
      activeSlotImage.assetUri = "camera_arrow_green";
    }
    let photoBorder = this._window?.findChildByName("photo_border");
    let cameraButton = this._window?.findChildByName(`cameraButton_${this._activeSlotIndex}`);
    if (photoBorder != null && cameraButton != null) {
      photoBorder.x = cameraButton.x - 1 + (cameraButton.parent?.x ?? 0);
      photoBorder.y = cameraButton.y - 3 + (cameraButton.parent?.y ?? 0);
      photoBorder.visible = true;
      let deletePhotoButton = this._window?.findChildByName("delete_photo_button");
      if (deletePhotoButton != null) {
        deletePhotoButton.y = photoBorder.y;
        deletePhotoButton.x = photoBorder.right - deletePhotoButton.width;
      }
    }
  }
  setMode(previewImageMode) {
    this._previewImageMode = previewImageMode;
    let buttonEditor = this._window?.findChildByName("button_editor");
    let cameraCrosshair = this._window?.findChildByName("camera_crosshair");
    let photoDate = this._window?.findChildByName("photo_date");
    let photoRoomName = this._window?.findChildByName("photo_roomname");
    let buyButtonBg = this._window?.findChildByName("buyButtonBg");
    let deletePhotoButton = this._window?.findChildByName("delete_photo_button");
    if (photoDate != null) {
      photoDate.visible = false;
    }
    if (photoRoomName != null) {
      photoRoomName.visible = false;
    }
    if (cameraCrosshair) {
      cameraCrosshair.visible = !previewImageMode;
    }
    if (deletePhotoButton) {
      deletePhotoButton.visible = previewImageMode;
    }
    if (buttonEditor) {
      buttonEditor.visible = previewImageMode;
    }
    if (buyButtonBg) {
      buyButtonBg.visible = previewImageMode;
    }
  }
  getFromMemoryCache() {
    let drewAny = false;
    for (let i = 0; i < CameraViewFinder._shotImages.length; i++) {
      let slotData = CameraViewFinder._shotImages[i];
      if (slotData?.isEmpty === false && slotData.image != null) {
        this.drawImageToSlot(i, slotData);
        drewAny = true;
      }
    }
    return drewAny;
  }
  drawImageToSlot(slotIndex, cameraSlotData) {
    let slotWrapper = this._window?.findChildByName(`cameraSlot_${slotIndex}`);
    if (slotWrapper == null || cameraSlotData.image == null) return;
    slotWrapper.bitmap = new BitmapData(Math.max(1, slotWrapper.width), Math.max(1, slotWrapper.height), false, 0);
    let scale = (slotWrapper.width - 2) / this._imageWidth;
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(scale, scale);
    flashMatrix.tx = 1;
    flashMatrix.ty = 1;
    slotWrapper.bitmap.draw(cameraSlotData.image, flashMatrix, null, null, null, true);
  }
  findNextEmptySlotIndex() {
    for (let i = 0; i < CameraViewFinder._shotImages.length; i++)
      if (CameraViewFinder._shotImages[i]?.isEmpty !== false) return i;
    return -1;
  }
  clearCurrentSlot(keepExisting = false) {
    let slotData = CameraViewFinder._shotImages[this._activeSlotIndex] ?? null;
    if (keepExisting && slotData?.isEmpty === false) return;
    CameraViewFinder._shotImages[this._activeSlotIndex] = null;
    CameraViewFinder._renderRoomMessages[this._activeSlotIndex] = null;
    this.addToCurrentSlot(new BitmapData(320, 320, false, 13816530), true);
    let emptySlotData = CameraViewFinder._shotImages[this._activeSlotIndex] ?? null;
    if (this._imageWrapper != null && emptySlotData?.image != null) {
      this._imageWrapper.bitmap = emptySlotData.image.clone();
    }
    this.setMode(false);
  }
  addToCurrentSlot(bitmapData, isEmpty = false, keepExisting = false) {
    let cameraSlotData = new CameraSlotData();
    cameraSlotData.image = bitmapData;
    if (isEmpty) {
      cameraSlotData.isEmpty = true;
    } else {
      cameraSlotData.setDate(new Date());
      cameraSlotData.isEmpty = false;
    }
    if ((!keepExisting && !isEmpty) || CameraViewFinder._shotImages[this._activeSlotIndex] == null) {
      CameraViewFinder._shotImages[this._activeSlotIndex] = cameraSlotData;
    }
    this.drawImageToSlot(this._activeSlotIndex, cameraSlotData);
    if (!isEmpty) {
      let nextEmptySlotIndex = this.findNextEmptySlotIndex();
      if (nextEmptySlotIndex >= 0) {
        this.setActiveSlot(nextEmptySlotIndex);
      } else {
        if (!CameraViewFinder._cameraFullAlertShown && !keepExisting) {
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
