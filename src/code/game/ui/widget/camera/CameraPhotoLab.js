var CameraPhotoLab = class CameraPhotoLab {
  constructor(e) {
    this._widget = e;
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
  static preloadEffects(e, t, r) {
    let a = [];
    let s = CameraEffect.getEffects(t, r);
    for (let o of s.getValues())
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
  openPhotoLab(e) {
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
    let t = this._window?.findChildByName("captionInput");
    if (t) {
      t.procedure = this.captionProcedure;
    }
    let s = this._window?.findChildByName("zoom_button")?.getChildByName("centerizer")?.getChildByName("zoom_text");
    if (s != null) {
      s.width = s.textWidth + CameraPhotoLab.TEXT_WIDTH_MARGIN;
    }
    let c = this._window?.findChildByName("save_button")?.getChildByName("centerizer")?.getChildByName("save_text");
    if (c != null) {
      c.width = c.textWidth + CameraPhotoLab.TEXT_WIDTH_MARGIN;
    }
    let f = this._window?.findChildByName("save_click_catcher");
    if (f != null) {
      let l = new FlashSprite();
      l.graphics.beginFill(16711680, 0);
      l.graphics.drawRect(0, 0, f.width, f.height);
      f.setDisplayObject(l);
      l.addEventListener(FlashMouseEvent.CLICK, this.offerSaveAsFile);
    }
    this.buildTypeButtons();
    this.setImageAndFilterButtons(e);
    this._sliderEffectInfo = this._window?.findChildByName("slider_effect_info");
    CameraEffect.resetAllEffects();
  }
  setCaptionText(e) {
    let t = this._window?.findChildByName("captionInput");
    if (t) {
      t.text = e;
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
  publishingStatus(e) {
    CameraPhotoLab._purchaseConfirmationDialog?.publishingStatus(e);
  }
  competitionStatus(e) {
    CameraPhotoLab._purchaseConfirmationDialog?.competitionStatus(e);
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
  setImageAndFilterButtons(e) {
    this._sourceImage = e.clone();
    if (this._imageWrapper != null) {
      this._imageWrapper.bitmap = e;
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
    let a = this.createTypeButton(CameraEffect.TYPE_COLORMATRIX, "camera_icon_colorfilter");
    a.x = e + (this._itemGrid.width - (r * (a.width + t) - t)) / 2;
    a.y = 50;
    this._window.addChild(a);
    let s = this.createTypeButton(CameraEffect.TYPE_COMPOSITE, "camera_icon_compositefilter");
    s.x = a.right + t;
    s.y = a.y;
    this._window.addChild(s);
  }
  buildFilterButtons() {
    if (this._widget == null || this._window == null || this._sourceImage == null) return;
    if (!CameraFxPreloader.preloadFinished()) {
      setTimeout(() => this.buildFilterButtons(), 200);
      return;
    }
    let e = 0;
    let t = this._widget.handler.roomDesktop?.questEngine;
    if (t != null) {
      e = t.getAchievementLevel("explore", "ACH_CameraPhotoCount");
      if (e === 0) {
        e = t.getAchievementLevel("archive", "ACH_CameraPhotoCount");
      }
    }
    let r = CameraEffect.getEffects(
      this._widget.component?.getProperty("camera.available.effects") ?? "",
      this._widget.localizations,
    );
    for (let s of r.getValues()) {
      let o = this.createFxButton(s, this._sourceImage.clone(), e);
      if (o != null) {
        let d = s.description;
        if (e < s.achievementLevel) {
          d = `${this._widget.localizations?.getLocalization("camera.effect.required.level", "camera.effect.required.level") ?? ""} ${s.achievementLevel}`;
        }
        o.toolTipCaption = d;
      }
    }
    let a = this._window.findChildByName("slider_container");
    this._fxStrengthSlider = new CameraFxStrengthSlider(this, a, this._widget.windowManager?.assets);
    this._fxStrengthSlider.disable();
    CameraEffect.setMaxValue(this._fxStrengthSlider.getScale());
    this.setFilterType(CameraEffect.TYPE_COLORMATRIX);
  }
  createTypeButton(e, t) {
    let r = this._widget?.getXmlWindow("camera_typebutton");
    let a = r?.findChildByName("icon");
    let s = this._widget?.windowManager?.assets.getAssetByName(t);
    if (a != null && s?.content instanceof BitmapData) {
      a.bitmap = s.content.clone();
    }
    if (r != null) {
      r.name = `typebutton,${e}`;
      r.toolTipCaption = e;
      this._typeButtons.add(e, r);
    }
    return r;
  }
  createFxButton(e, t, r) {
    let a = this._widget?.getXmlWindow("camera_filterbutton");
    if (a == null) return null;
    if (r >= e.achievementLevel) {
      let s = a.findChildByName("content");
      if (s != null) {
        s.bitmap = new BitmapData(Math.max(1, s.width), Math.max(1, s.height), true, 0);
        let o = s.width / t.width;
        let d = new FlashMatrix();
        switch ((d.scale(o, o), e.type)) {
          case CameraEffect.TYPE_COLORMATRIX:
            t.applyFilter(t, t.rect, new FlashPoint(0, 0), e.getColorMatrixFilter(true));
            break;
          case CameraEffect.TYPE_COMPOSITE: {
            let f = CameraFxPreloader.getImage(e.name);
            if (f == null) return null;
            t.draw(f, void 0, null, e.blendmode ?? BlendMode.NORMAL, void 0, true);
            break;
          }
          case CameraEffect.TYPE_FRAME: {
            let f = CameraFxPreloader.getImage(e.name);
            if (f == null) return null;
            t.draw(f, void 0, null, void 0, void 0, true);
            break;
          }
        }
        let c = new Bitmap();
        c.bitmapData = t;
        s.bitmap.draw(c, d, null, void 0, void 0, true);
      }
      a.procedure = this.effectButtonClick;
    } else {
      let s = a.findChildByName("lock_indicator");
      if (s) {
        s.visible = true;
      }
    }
    a.name = e.name;
    e.button = a;
    this._effectsByName.setProperty(a.name, e);
    return a;
  }
  effectButtonClick = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK) return;
    if (t.name === "remove_effect_button") {
      let a = this._effectsByName.getProperty(t.parent?.name ?? "");
      if (a != null) {
        a.setChosen(false);
        if (this._selectedEffect === a) {
          this._fxStrengthSlider?.disable();
          this._selectedEffect = null;
        }
        this.renderAllEffects();
      }
      return;
    }
    let r = this._effectsByName.getProperty(t.name);
    if (r != null) {
      this.setActiveEffect(r);
    }
  }, "effectButtonClick");
  captionProcedure = __name((e, t) => {
    if (e.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN) {
      let r = e;
      this._captionInputKeyEvents = r.ctrlKey || r.charCode === 0 ? 0 : this._captionInputKeyEvents + 1;
    } else if (e.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP) this._captionInputKeyEvents = 0;
    else if (e.type === WindowEvent.WINDOW_EVENT_CHANGE) {
      let r = this._window?.findChildByName("captionInput");
      if (this._captionInputKeyEvents === 1) {
        this._captionText = r?.text ?? "";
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
    let e = this._window?.findChildByName("captionInput")?.text ?? "";
    CameraPhotoLab._purchaseConfirmationDialog = new PhotoPurchaseConfirmationDialog(this._widget, e);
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
    let r = new Date();
    let a = `Habbo_${r.getFullYear()}-${String(r.getMonth() + 1).padStart(2, "0")}-${String(r.getDate()).padStart(2, "0")}_${String(r.getHours()).padStart(2, "0")}-${String(r.getMinutes()).padStart(2, "0")}-${String(r.getSeconds()).padStart(2, "0")}.png`;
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
  setActiveEffect(e) {
    this._selectedEffect?.turnOffHighlight();
    this._selectedEffect = e;
    this._selectedEffect.setChosen(true);
    if (e.usesEffectStrength()) {
      this._fxStrengthSlider?.enable();
      this._fxStrengthSlider?.setValue(e.value);
      this.updateSliderEffectInfo();
    } else {
      this._fxStrengthSlider?.disable();
    }
    if (e.allowsOnlyOneInstance()) {
      this.turnOffOtherEffectsOfSameType(e);
    }
    this.renderAllEffects();
  }
  turnOffOtherEffectsOfSameType(e) {
    for (let t of this._effectsByName.getValues())
      if (t.type === e.type && t !== e) {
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
      let r = t.findChildByName("active_border");
      if (r) {
        r.visible = t.name === `typebutton,${e}`;
      }
    }
  }
  renderAllEffects() {
    if (this._sourceImage == null || this._imageWrapper == null) return;
    let e = this._sourceImage.clone();
    if (this._isZoomed) {
      let t = new FlashMatrix();
      t.a = 2;
      t.d = 2;
      t.tx = -e.width / 2;
      t.ty = -e.height / 2;
      let r = new BitmapData(e.width, e.height);
      r.draw(e, t);
      e = r;
    }
    for (let t of this._effectsByName.getValues())
      if (t.isOn) {
        if (t.type === CameraEffect.TYPE_COLORMATRIX)
          e.applyFilter(e, e.rect, new FlashPoint(0, 0), t.getColorMatrixFilter());
        else if (t.type === CameraEffect.TYPE_COMPOSITE) {
          let r = CameraFxPreloader.getImage(t.name);
          if (r != null) {
            let a = new ColorTransform(1, 1, 1, t.getEffectStrength());
            e.draw(r, void 0, a, t.blendmode ?? BlendMode.NORMAL);
          }
        }
      }
    for (let t of this._effectsByName.getValues())
      if (t.isOn && t.type === CameraEffect.TYPE_FRAME) {
        let r = CameraFxPreloader.getImage(t.name);
        if (r != null) {
          e.draw(r);
        }
      }
    this._imageWrapper.bitmap = e;
    this._imageWrapper.invalidate();
  }
};
