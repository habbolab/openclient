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
  static preloadEffects(baseUrl, availableEffects, localizationManager) {
    let fxImageNames = [];
    let effects = CameraEffect.getEffects(availableEffects, localizationManager);
    for (let effect of effects.getValues())
      if (effect.type === CameraEffect.TYPE_COMPOSITE || effect.type === CameraEffect.TYPE_FRAME) {
        fxImageNames.push(effect.name);
      }
    CameraFxPreloader.init(baseUrl, fxImageNames);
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
    let captionInput = this._window?.findChildByName("captionInput");
    if (captionInput) {
      captionInput.procedure = this.captionProcedure;
    }
    let zoomText = this._window
      ?.findChildByName("zoom_button")
      ?.getChildByName("centerizer")
      ?.getChildByName("zoom_text");
    if (zoomText != null) {
      zoomText.width = zoomText.textWidth + CameraPhotoLab.TEXT_WIDTH_MARGIN;
    }
    let saveText = this._window
      ?.findChildByName("save_button")
      ?.getChildByName("centerizer")
      ?.getChildByName("save_text");
    if (saveText != null) {
      saveText.width = saveText.textWidth + CameraPhotoLab.TEXT_WIDTH_MARGIN;
    }
    let saveClickCatcher = this._window?.findChildByName("save_click_catcher");
    if (saveClickCatcher != null) {
      let flashSprite = new FlashSprite();
      flashSprite.graphics.beginFill(16711680, 0);
      flashSprite.graphics.drawRect(0, 0, saveClickCatcher.width, saveClickCatcher.height);
      saveClickCatcher.setDisplayObject(flashSprite);
      flashSprite.addEventListener(FlashMouseEvent.CLICK, this.offerSaveAsFile);
    }
    this.buildTypeButtons();
    this.setImageAndFilterButtons(bitmapData);
    this._sliderEffectInfo = this._window?.findChildByName("slider_effect_info");
    CameraEffect.resetAllEffects();
  }
  setCaptionText(text) {
    let captionInput = this._window?.findChildByName("captionInput");
    if (captionInput) {
      captionInput.text = text;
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
  setRenderedPhotoUrl(url) {
    CameraPhotoLab._purchaseConfirmationDialog?.loadRenderedPhoto(url);
  }
  getEffectDataJson() {
    let effectData = [];
    for (let effect of this._effectsByName.getValues())
      if (effect.isOn && effect.type !== CameraEffect.TYPE_FRAME) {
        effectData.push({ name: effect.name, alpha: (effect.getEffectStrength() * 255) | 0 });
      }
    for (let effect of this._effectsByName.getValues())
      if (effect.isOn && effect.type === CameraEffect.TYPE_FRAME) {
        effectData.push({ name: effect.name });
      }
    return JSON.stringify(effectData);
  }
  getZoom() {
    return this._isZoomed ? 2 : 1;
  }
  setSelectedFxValue(value) {
    if (this._selectedEffect != null) {
      this._selectedEffect.value = value;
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
    let gridLeft = (this._window.margins.left ?? 0) + this._itemGrid.x;
    let gap = 6;
    let buttonCount = 2;
    let colorFilterButton = this.createTypeButton(CameraEffect.TYPE_COLORMATRIX, "camera_icon_colorfilter");
    colorFilterButton.x = gridLeft + (this._itemGrid.width - (buttonCount * (colorFilterButton.width + gap) - gap)) / 2;
    colorFilterButton.y = 50;
    this._window.addChild(colorFilterButton);
    let compositeFilterButton = this.createTypeButton(CameraEffect.TYPE_COMPOSITE, "camera_icon_compositefilter");
    compositeFilterButton.x = colorFilterButton.right + gap;
    compositeFilterButton.y = colorFilterButton.y;
    this._window.addChild(compositeFilterButton);
  }
  buildFilterButtons() {
    if (this._widget == null || this._window == null || this._sourceImage == null) return;
    if (!CameraFxPreloader.preloadFinished()) {
      setTimeout(() => this.buildFilterButtons(), 200);
      return;
    }
    let achievementLevel = 0;
    let questEngine = this._widget.handler.roomDesktop?.questEngine;
    if (questEngine != null) {
      achievementLevel = questEngine.getAchievementLevel("explore", "ACH_CameraPhotoCount");
      if (achievementLevel === 0) {
        achievementLevel = questEngine.getAchievementLevel("archive", "ACH_CameraPhotoCount");
      }
    }
    let effects = CameraEffect.getEffects(
      this._widget.component?.getProperty("camera.available.effects") ?? "",
      this._widget.localizations,
    );
    for (let effect of effects.getValues()) {
      let fxButton = this.createFxButton(effect, this._sourceImage.clone(), achievementLevel);
      if (fxButton != null) {
        let tooltipCaption = effect.description;
        if (achievementLevel < effect.achievementLevel) {
          tooltipCaption = `${this._widget.localizations?.getLocalization("camera.effect.required.level", "camera.effect.required.level") ?? ""} ${effect.achievementLevel}`;
        }
        fxButton.toolTipCaption = tooltipCaption;
      }
    }
    let sliderContainer = this._window.findChildByName("slider_container");
    this._fxStrengthSlider = new CameraFxStrengthSlider(this, sliderContainer, this._widget.windowManager?.assets);
    this._fxStrengthSlider.disable();
    CameraEffect.setMaxValue(this._fxStrengthSlider.getScale());
    this.setFilterType(CameraEffect.TYPE_COLORMATRIX);
  }
  createTypeButton(type, iconName) {
    let xmlWindow = this._widget?.getXmlWindow("camera_typebutton");
    let icon = xmlWindow?.findChildByName("icon");
    let iconAsset = this._widget?.windowManager?.assets.getAssetByName(iconName);
    if (icon != null && iconAsset?.content instanceof BitmapData) {
      icon.bitmap = iconAsset.content.clone();
    }
    if (xmlWindow != null) {
      xmlWindow.name = `typebutton,${type}`;
      xmlWindow.toolTipCaption = type;
      this._typeButtons.add(type, xmlWindow);
    }
    return xmlWindow;
  }
  createFxButton(cameraEffect, bitmapData, achievementLevel) {
    let xmlWindow = this._widget?.getXmlWindow("camera_filterbutton");
    if (xmlWindow == null) return null;
    if (achievementLevel >= cameraEffect.achievementLevel) {
      let content = xmlWindow.findChildByName("content");
      if (content != null) {
        content.bitmap = new BitmapData(Math.max(1, content.width), Math.max(1, content.height), true, 0);
        let scale = content.width / bitmapData.width;
        let flashMatrix = new FlashMatrix();
        switch ((flashMatrix.scale(scale, scale), cameraEffect.type)) {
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
        content.bitmap.draw(bitmap, flashMatrix, null, void 0, void 0, true);
      }
      xmlWindow.procedure = this.effectButtonClick;
    } else {
      let lockIndicator = xmlWindow.findChildByName("lock_indicator");
      if (lockIndicator) {
        lockIndicator.visible = true;
      }
    }
    xmlWindow.name = cameraEffect.name;
    cameraEffect.button = xmlWindow;
    this._effectsByName.setProperty(xmlWindow.name, cameraEffect);
    return xmlWindow;
  }
  effectButtonClick = __name((event, target) => {
    if (event.type !== WindowMouseEvent.CLICK) return;
    if (target.name === "remove_effect_button") {
      let property = this._effectsByName.getProperty(target.parent?.name ?? "");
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
    let property = this._effectsByName.getProperty(target.name);
    if (property != null) {
      this.setActiveEffect(property);
    }
  }, "effectButtonClick");
  captionProcedure = __name((event, target) => {
    if (event.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN) {
      let keyEvent = event;
      this._captionInputKeyEvents = keyEvent.ctrlKey || keyEvent.charCode === 0 ? 0 : this._captionInputKeyEvents + 1;
    } else if (event.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP) this._captionInputKeyEvents = 0;
    else if (event.type === WindowEvent.WINDOW_EVENT_CHANGE) {
      let captionInput = this._window?.findChildByName("captionInput");
      if (this._captionInputKeyEvents === 1) {
        this._captionText = captionInput?.text ?? "";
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
    let photoDataSent = this._widget?.sendPhotoData() ?? false;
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
    if (!photoDataSent) {
      CameraPhotoLab._purchaseConfirmationDialog.setRenderingFailed();
      this._widget?.windowManager?.alert("${generic.alert.title}", "${camera.alert.too_much_stuff}", 0, null);
    }
    this.hide();
  }
  offerSaveAsFile = __name(() => {
    let bitmap = this._imageWrapper?.bitmap?.clone();
    if (bitmap == null) return;
    let pngBytes;
    try {
      pngBytes = PNGEncoder.encode(bitmap);
    } finally {
      bitmap.dispose();
    }
    let date = new Date();
    let fileName = `Habbo_${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}_${String(date.getHours()).padStart(2, "0")}-${String(date.getMinutes()).padStart(2, "0")}-${String(date.getSeconds()).padStart(2, "0")}.png`;
    try {
      this._file.save(pngBytes, fileName);
    } catch {}
  }, "offerSaveAsFile");
  logChosenEffects() {
    for (let effect of this._effectsByName.getValues())
      if (effect.isOn) {
        this._widget?.handler.containerRef?.habboTracking?.trackEventLog(
          "Stories",
          "camera",
          "stories.photo.effect.chosen",
          effect.name,
        );
      }
  }
  windowEventHandler = __name((event, target) => {
    if (!(this._disposed || this._window == null || event.type !== WindowMouseEvent.CLICK)) {
      switch (target.name) {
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
      if (target.name.indexOf("typebutton") !== -1) {
        this.setFilterType(target.name.split(",")[1] ?? "");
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
    for (let effect of this._effectsByName.getValues())
      if (effect.type === cameraEffect.type && effect !== cameraEffect) {
        effect.setChosen(false);
      }
  }
  setFilterType(type) {
    this._selectedEffect?.turnOffHighlight();
    this._itemGrid?.removeGridItems();
    for (let effect of this._effectsByName.getValues())
      if (effect.type === type && effect.button != null) {
        this._itemGrid?.addGridItem(effect.button);
      }
    this.highlightSelectedButtonType(type);
  }
  highlightSelectedButtonType(type) {
    for (let typeButton of this._typeButtons.getValues()) {
      let activeBorder = typeButton.findChildByName("active_border");
      if (activeBorder) {
        activeBorder.visible = typeButton.name === `typebutton,${type}`;
      }
    }
  }
  renderAllEffects() {
    if (this._sourceImage == null || this._imageWrapper == null) return;
    let renderedImage = this._sourceImage.clone();
    if (this._isZoomed) {
      let flashMatrix = new FlashMatrix();
      flashMatrix.a = 2;
      flashMatrix.d = 2;
      flashMatrix.tx = -renderedImage.width / 2;
      flashMatrix.ty = -renderedImage.height / 2;
      let bitmapData = new BitmapData(renderedImage.width, renderedImage.height);
      bitmapData.draw(renderedImage, flashMatrix);
      renderedImage = bitmapData;
    }
    for (let effect of this._effectsByName.getValues())
      if (effect.isOn) {
        if (effect.type === CameraEffect.TYPE_COLORMATRIX)
          renderedImage.applyFilter(
            renderedImage,
            renderedImage.rect,
            new FlashPoint(0, 0),
            effect.getColorMatrixFilter(),
          );
        else if (effect.type === CameraEffect.TYPE_COMPOSITE) {
          let image = CameraFxPreloader.getImage(effect.name);
          if (image != null) {
            let colorTransform = new ColorTransform(1, 1, 1, effect.getEffectStrength());
            renderedImage.draw(image, void 0, colorTransform, effect.blendmode ?? BlendMode.NORMAL);
          }
        }
      }
    for (let effect of this._effectsByName.getValues())
      if (effect.isOn && effect.type === CameraEffect.TYPE_FRAME) {
        let image = CameraFxPreloader.getImage(effect.name);
        if (image != null) {
          renderedImage.draw(image);
        }
      }
    this._imageWrapper.bitmap = renderedImage;
    this._imageWrapper.invalidate();
  }
};
