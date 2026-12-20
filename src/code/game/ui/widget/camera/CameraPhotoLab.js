var CameraPhotoLab = class CameraPhotoLab {
  constructor(widget) {
    this._widget = widget;
  }
  static {
    __name(this, "CameraPhotoLab");
  }
  static TEXT_WIDTH_MARGIN = 6;
  static _purchaseConfirmationDialog = null;
  _file = new FileReference();
  _window = null;
  _imageWrapper = null;
  _sourceImage = null;
  _fxStrengthSlider = null;
  _sliderEffectInfo = null;
  _selectedEffect = null;
  _effectsByName = new HabboMap();
  _itemGrid = null;
  _typeButtons = new HabboMap();
  _captionInputKeyEvents = 0;
  _captionText = "";
  _isZoomed = false;
  _disposed = false;
  static preloadEffects(e, t, localizationManager) {
    let a = [];
    let effects = CameraEffect.getEffects(t, localizationManager);
    for (let o of effects.getValues())
      if (o.type === CameraEffect.TYPE_COMPOSITE || o.type === CameraEffect.TYPE_FRAME) {
        a.push(o.name);
      }
    CameraFxPreloader.init(e, a);
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      CameraPhotoLab._purchaseConfirmationDialog?.hide();
      CameraPhotoLab._purchaseConfirmationDialog = null;
      CameraEffect.resetAllEffects();
      this._window?.dispose();
      this._window = null;
      this._imageWrapper = null;
      this._sourceImage = null;
      this._fxStrengthSlider?.dispose();
      this._fxStrengthSlider = null;
      this._sliderEffectInfo = null;
      this._selectedEffect = null;
      this._effectsByName.dispose();
      this._typeButtons.dispose();
      this._widget = null;
      this._disposed = true;
    }
  }
  openPhotoLab(bitmapData) {
    this._window = this._widget?.getXmlWindow("camera_editor");
    this._window?.center();
    if (this._widget?.component?.getProperty("camera.effects.enabled") !== "true") {
      this.openPurchaseConfirmationDialog();
      return;
    }
    this._itemGrid = this._window?.findChildByName("item_grid");
    if (this._itemGrid != null) {
      this._itemGrid.spacing = 7;
    }
    this._imageWrapper = this._window?.findChildByName("image");
    if (this._window != null) {
      this._window.procedure = this.windowEventHandler;
    }
    let childByName = this._window?.findChildByName("captionInput");
    if (childByName) {
      childByName.procedure = this.captionProcedure;
    }
    let childByName2 = this._window
      ?.findChildByName("zoom_button")
      ?.getChildByName("centerizer")
      ?.getChildByName("zoom_text");
    if (childByName2 != null) {
      childByName2.width = childByName2.textWidth + CameraPhotoLab.TEXT_WIDTH_MARGIN;
    }
    let childByName3 = this._window
      ?.findChildByName("save_button")
      ?.getChildByName("centerizer")
      ?.getChildByName("save_text");
    if (childByName3 != null) {
      childByName3.width = childByName3.textWidth + CameraPhotoLab.TEXT_WIDTH_MARGIN;
    }
    let f = this._window?.findChildByName("save_click_catcher");
    if (f != null) {
      let flashSprite = new FlashSprite();
      flashSprite.graphics.beginFill(16711680, 0);
      flashSprite.graphics.drawRect(0, 0, f.width, f.height);
      f.setDisplayObject(flashSprite);
      flashSprite.addEventListener(FlashMouseEvent.CLICK, this.offerSaveAsFile);
    }
    this.buildTypeButtons();
    this.setImageAndFilterButtons(bitmapData);
    this._sliderEffectInfo = this._window?.findChildByName("slider_effect_info");
    CameraEffect.resetAllEffects();
  }
  setCaptionText(e) {
    let childByName = this._window?.findChildByName("captionInput");
    if (childByName) {
      childByName.text = e;
    }
  }
  show() {
    if (this._window) {
      this._window.visible = true;
    }
  }
  hide() {
    if (this._window) {
      this._window.visible = false;
    }
  }
  closePurchaseConfirmation() {
    CameraPhotoLab._purchaseConfirmationDialog?.hide();
    CameraPhotoLab._purchaseConfirmationDialog = null;
  }
  animatePurchaseIconToToolbar() {
    CameraPhotoLab._purchaseConfirmationDialog?.animateIconToToolbar();
  }
  publishingStatus(cameraPublishStatusMessageEvent) {
    CameraPhotoLab._purchaseConfirmationDialog?.publishingStatus(cameraPublishStatusMessageEvent);
  }
  competitionStatus(competitionStatusMessageEvent) {
    CameraPhotoLab._purchaseConfirmationDialog?.competitionStatus(competitionStatusMessageEvent);
  }
  setRenderedPhotoUrl(e) {
    CameraPhotoLab._purchaseConfirmationDialog?.loadRenderedPhoto(e);
  }
  getEffectDataJson() {
    let e = [];
    for (let t of this._effectsByName.getValues())
      if (t.isOn && t.type !== CameraEffect.TYPE_FRAME) {
        e.push({ name: t.name, alpha: (t.getEffectStrength() * 255) | 0 });
      }
    for (let t of this._effectsByName.getValues())
      if (t.isOn && t.type === CameraEffect.TYPE_FRAME) {
        e.push({ name: t.name });
      }
    return JSON.stringify(e);
  }
  getZoom() {
    return this._isZoomed ? 2 : 1;
  }
  setSelectedFxValue(e) {
    if (this._selectedEffect != null) {
      this._selectedEffect.value = e;
      this.updateSliderEffectInfo();
      this.renderAllEffects();
    }
  }
  setImageAndFilterButtons(bitmapData) {
    this._sourceImage = bitmapData.clone();
    if (this._imageWrapper != null) {
      this._imageWrapper.bitmap = bitmapData;
    }
    this.buildFilterButtons();
  }
  updateSliderEffectInfo() {
    if (!(this._sliderEffectInfo == null || this._selectedEffect == null)) {
      this._sliderEffectInfo.text = `${this._selectedEffect.description} ${(this._selectedEffect.getEffectStrength() * 100) | 0}%`;
      this._sliderEffectInfo.width = this._sliderEffectInfo.textWidth + CameraPhotoLab.TEXT_WIDTH_MARGIN;
    }
  }
  buildTypeButtons() {
    if (this._typeButtons.length > 0 || this._window == null || this._itemGrid == null) return;
    let e = (this._window.margins.left ?? 0) + this._itemGrid.x;
    let t = 6;
    let r = 2;
    let typeButton = this.createTypeButton(CameraEffect.TYPE_COLORMATRIX, "camera_icon_colorfilter");
    typeButton.x = e + (this._itemGrid.width - (r * (typeButton.width + t) - t)) / 2;
    typeButton.y = 50;
    this._window.addChild(typeButton);
    let typeButton2 = this.createTypeButton(CameraEffect.TYPE_COMPOSITE, "camera_icon_compositefilter");
    typeButton2.x = typeButton.right + t;
    typeButton2.y = typeButton.y;
    this._window.addChild(typeButton2);
  }
  buildFilterButtons() {
    if (this._widget == null || this._window == null || this._sourceImage == null) return;
    if (!CameraFxPreloader.preloadFinished()) {
      setTimeout(() => this.buildFilterButtons(), 200);
      return;
    }
    let e = 0;
    let questEngine = this._widget.handler.roomDesktop?.questEngine;
    if (questEngine != null) {
      e = questEngine.getAchievementLevel("explore", "ACH_CameraPhotoCount");
      if (e === 0) {
        e = questEngine.getAchievementLevel("archive", "ACH_CameraPhotoCount");
      }
    }
    let effects = CameraEffect.getEffects(
      this._widget.component?.getProperty("camera.available.effects") ?? "",
      this._widget.localizations,
    );
    for (let s of effects.getValues()) {
      let fxButton = this.createFxButton(s, this._sourceImage.clone(), e);
      if (fxButton != null) {
        let d = s.description;
        if (e < s.achievementLevel) {
          d = `${this._widget.localizations?.getLocalization("camera.effect.required.level", "camera.effect.required.level") ?? ""} ${s.achievementLevel}`;
        }
        fxButton.toolTipCaption = d;
      }
    }
    let childByName = this._window.findChildByName("slider_container");
    this._fxStrengthSlider = new CameraFxStrengthSlider(this, childByName, this._widget.windowManager?.assets);
    this._fxStrengthSlider.disable();
    CameraEffect.setMaxValue(this._fxStrengthSlider.getScale());
    this.setFilterType(CameraEffect.TYPE_COLORMATRIX);
  }
  createTypeButton(e, t) {
    let xmlWindow = this._widget?.getXmlWindow("camera_typebutton");
    let childByName = xmlWindow?.findChildByName("icon");
    let assetByName = this._widget?.windowManager?.assets.getAssetByName(t);
    if (childByName != null && assetByName?.content instanceof BitmapData) {
      childByName.bitmap = assetByName.content.clone();
    }
    if (xmlWindow != null) {
      xmlWindow.name = `typebutton,${e}`;
      xmlWindow.toolTipCaption = e;
      this._typeButtons.add(e, xmlWindow);
    }
    return xmlWindow;
  }
  createFxButton(cameraEffect, bitmapData, r) {
    let xmlWindow = this._widget?.getXmlWindow("camera_filterbutton");
    if (xmlWindow == null) return null;
    if (r >= cameraEffect.achievementLevel) {
      let childByName = xmlWindow.findChildByName("content");
      if (childByName != null) {
        childByName.bitmap = new BitmapData(Math.max(1, childByName.width), Math.max(1, childByName.height), true, 0);
        let o = childByName.width / bitmapData.width;
        let flashMatrix = new FlashMatrix();
        switch ((flashMatrix.scale(o, o), cameraEffect.type)) {
          case CameraEffect.TYPE_COLORMATRIX:
            bitmapData.applyFilter(
              bitmapData,
              bitmapData.rect,
              new FlashPoint(0, 0),
              cameraEffect.getColorMatrixFilter(true),
            );
            break;
          case CameraEffect.TYPE_COMPOSITE: {
            let image = CameraFxPreloader.getImage(cameraEffect.name);
            if (image == null) return null;
            bitmapData.draw(image, void 0, null, cameraEffect.blendmode ?? BlendMode.NORMAL, void 0, true);
            break;
          }
          case CameraEffect.TYPE_FRAME: {
            let image = CameraFxPreloader.getImage(cameraEffect.name);
            if (image == null) return null;
            bitmapData.draw(image, void 0, null, void 0, void 0, true);
            break;
          }
        }
        let bitmap = new Bitmap();
        bitmap.bitmapData = bitmapData;
        childByName.bitmap.draw(bitmap, flashMatrix, null, void 0, void 0, true);
      }
      xmlWindow.procedure = this.effectButtonClick;
    } else {
      let childByName = xmlWindow.findChildByName("lock_indicator");
      if (childByName) {
        childByName.visible = true;
      }
    }
    xmlWindow.name = cameraEffect.name;
    cameraEffect.button = xmlWindow;
    this._effectsByName.setProperty(xmlWindow.name, cameraEffect);
    return xmlWindow;
  }
  effectButtonClick = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK) return;
    if (t.name === "remove_effect_button") {
      let property = this._effectsByName.getProperty(t.parent?.name ?? "");
      if (property != null) {
        property.setChosen(false);
        if (this._selectedEffect === property) {
          this._fxStrengthSlider?.disable();
          this._selectedEffect = null;
        }
        this.renderAllEffects();
      }
      return;
    }
    let property = this._effectsByName.getProperty(t.name);
    if (property != null) {
      this.setActiveEffect(property);
    }
  }, "effectButtonClick");
  captionProcedure = __name((e, t) => {
    if (e.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN) {
      let r = e;
      this._captionInputKeyEvents = r.ctrlKey || r.charCode === 0 ? 0 : this._captionInputKeyEvents + 1;
    } else if (e.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP) this._captionInputKeyEvents = 0;
    else if (e.type === WindowEvent.WINDOW_EVENT_CHANGE) {
      let childByName = this._window?.findChildByName("captionInput");
      if (this._captionInputKeyEvents === 1) {
        this._captionText = childByName?.text ?? "";
      } else {
        this.setCaptionText(this._captionText);
      }
      this._captionInputKeyEvents = 0;
    }
  }, "captionProcedure");
  openPurchaseConfirmationDialog() {
    CameraPhotoLab._purchaseConfirmationDialog?.hide();
    if (this._widget?.container?.sessionDataManager?.isAccountSafetyLocked()) {
      this._widget.windowManager?.alert("${generic.alert.title}", "${notifications.text.safety_locked}", 0, null);
      if (this._widget.component?.getProperty("camera.effects.enabled") !== "true") {
        this.dispose();
      }
      return;
    }
    let text = this._window?.findChildByName("captionInput")?.text ?? "";
    CameraPhotoLab._purchaseConfirmationDialog = new PhotoPurchaseConfirmationDialog(this._widget, text);
    let t = this._widget?.sendPhotoData() ?? false;
    CameraPhotoLab._purchaseConfirmationDialog.setPrices(
      this._widget?.handler.creditPrice ?? 0,
      this._widget?.handler.ducketPrice ?? 0,
      this._widget?.handler.publishDucketPrice ?? 0,
    );
    this._widget?.handler.containerRef?.habboTracking?.trackEventLog(
      "Stories",
      "camera",
      "stories.photo.purchase_dialog_opened",
    );
    if (!t) {
      CameraPhotoLab._purchaseConfirmationDialog.setRenderingFailed();
      this._widget?.windowManager?.alert("${generic.alert.title}", "${camera.alert.too_much_stuff}", 0, null);
    }
    this.hide();
  }
  offerSaveAsFile = __name(() => {
    let e = this._imageWrapper?.bitmap?.clone();
    if (e == null) return;
    let t;
    try {
      t = PNGEncoder.encode(e);
    } finally {
      e.dispose();
    }
    let date = new Date();
    let a = `Habbo_${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}_${String(date.getHours()).padStart(2, "0")}-${String(date.getMinutes()).padStart(2, "0")}-${String(date.getSeconds()).padStart(2, "0")}.png`;
    try {
      this._file.save(t, a);
    } catch {}
  }, "offerSaveAsFile");
  logChosenEffects() {
    for (let e of this._effectsByName.getValues())
      if (e.isOn) {
        this._widget?.handler.containerRef?.habboTracking?.trackEventLog(
          "Stories",
          "camera",
          "stories.photo.effect.chosen",
          e.name,
        );
      }
  }
  windowEventHandler = __name((e, t) => {
    if (!(this._disposed || this._window == null || e.type !== WindowMouseEvent.CLICK)) {
      switch (t.name) {
        case "cancel_button":
          this._widget?.startTakingPhoto("effectEditorCancel");
          this.dispose();
          return;
        case "header_button_close":
          this.dispose();
          return;
        case "help_button":
          this._widget?.component?.context.createLinkEvent("habbopages/camera");
          return;
        case "save_button":
          return;
        case "slider_container":
          return;
        case "zoom_button":
          this._isZoomed = !this._isZoomed;
          this.renderAllEffects();
          return;
        case "buy_button":
        case "purchase_button":
        case "purchase_display_object":
          this.logChosenEffects();
          this.openPurchaseConfirmationDialog();
          return;
        default:
          this._fxStrengthSlider?.disable();
          this._selectedEffect?.turnOffHighlight();
          break;
      }
      if (t.name.indexOf("typebutton") !== -1) {
        this.setFilterType(t.name.split(",")[1] ?? "");
      }
    }
  }, "windowEventHandler");
  setActiveEffect(selectedEffect) {
    this._selectedEffect?.turnOffHighlight();
    this._selectedEffect = selectedEffect;
    this._selectedEffect.setChosen(true);
    if (selectedEffect.usesEffectStrength()) {
      this._fxStrengthSlider?.enable();
      this._fxStrengthSlider?.setValue(selectedEffect.value);
      this.updateSliderEffectInfo();
    } else {
      this._fxStrengthSlider?.disable();
    }
    if (selectedEffect.allowsOnlyOneInstance()) {
      this.turnOffOtherEffectsOfSameType(selectedEffect);
    }
    this.renderAllEffects();
  }
  turnOffOtherEffectsOfSameType(cameraEffect) {
    for (let t of this._effectsByName.getValues())
      if (t.type === cameraEffect.type && t !== cameraEffect) {
        t.setChosen(false);
      }
  }
  setFilterType(e) {
    this._selectedEffect?.turnOffHighlight();
    this._itemGrid?.removeGridItems();
    for (let t of this._effectsByName.getValues())
      if (t.type === e && t.button != null) {
        this._itemGrid?.addGridItem(t.button);
      }
    this.highlightSelectedButtonType(e);
  }
  highlightSelectedButtonType(e) {
    for (let t of this._typeButtons.getValues()) {
      let childByName = t.findChildByName("active_border");
      if (childByName) {
        childByName.visible = t.name === `typebutton,${e}`;
      }
    }
  }
  renderAllEffects() {
    if (this._sourceImage == null || this._imageWrapper == null) return;
    let e = this._sourceImage.clone();
    if (this._isZoomed) {
      let flashMatrix = new FlashMatrix();
      flashMatrix.a = 2;
      flashMatrix.d = 2;
      flashMatrix.tx = -e.width / 2;
      flashMatrix.ty = -e.height / 2;
      let bitmapData = new BitmapData(e.width, e.height);
      bitmapData.draw(e, flashMatrix);
      e = bitmapData;
    }
    for (let t of this._effectsByName.getValues())
      if (t.isOn) {
        if (t.type === CameraEffect.TYPE_COLORMATRIX)
          e.applyFilter(e, e.rect, new FlashPoint(0, 0), t.getColorMatrixFilter());
        else if (t.type === CameraEffect.TYPE_COMPOSITE) {
          let image = CameraFxPreloader.getImage(t.name);
          if (image != null) {
            let colorTransform = new ColorTransform(1, 1, 1, t.getEffectStrength());
            e.draw(image, void 0, colorTransform, t.blendmode ?? BlendMode.NORMAL);
          }
        }
      }
    for (let t of this._effectsByName.getValues())
      if (t.isOn && t.type === CameraEffect.TYPE_FRAME) {
        let image = CameraFxPreloader.getImage(t.name);
        if (image != null) {
          e.draw(image);
        }
      }
    this._imageWrapper.bitmap = e;
    this._imageWrapper.invalidate();
  }
};
