var AvatarEditorGridItemEffect = class {
  static {
    __name(this, "AvatarEditorGridItemEffect");
  }
  _window;
  _bGCOLOR;
  _isSelected = false;
  _effectData;
  constructor(effectData, windowManagerComponent, assetLibraryCollection) {
    let editorEffectGriditemXml = assetLibraryCollection.getAssetByName("avatar_editor_effect_griditem_xml");
    this._window = windowManagerComponent.buildFromXML(editorEffectGriditemXml.content);
    this._bGCOLOR = this._window.findChildByTag("BG_COLOR");
    this._effectData = effectData;
    if (effectData != null) {
      this.bitmap = effectData.icon;
      this.amount = effectData.amountInInventory;
      if (effectData.isPermanent) {
        this.setSecondsLeft(effectData.duration, effectData.duration);
      } else {
        if (effectData.isActive) {
          this.setSecondsLeft(effectData.secondsLeft, effectData.duration);
        }
      }
    } else {
      this.bitmap = windowManagerComponent.assets.getAssetByName("avatar_editor_generic_remove_selection")?.content;
      this.amount = 1;
    }
    this.selected = false;
    this._window.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
  }
  get effectType() {
    return this._effectData?.type ?? -1;
  }
  get window() {
    return this._window;
  }
  set selected(isSelected) {
    this._isSelected = isSelected;
    if (this._bGCOLOR != null) {
      this._bGCOLOR.visible = this._isSelected;
      this._bGCOLOR.blend = 1;
    }
  }
  set bitmap(bitmapData) {
    let bitmap = this._window.findChildByName("bitmap");
    if (bitmap != null) {
      bitmap.bitmap = bitmapData;
    }
  }
  set amount(amount) {
    let effectAmountBg1 = this._window.findChildByName("effect_amount_bg1");
    let effectAmount = this._window.findChildByName("effect_amount");
    if (effectAmountBg1 != null) {
      effectAmountBg1.visible = amount > 1;
    }
    if (effectAmount != null) {
      effectAmount.text = amount.toString();
    }
  }
  setSecondsLeft(secondsLeft, duration) {
    let durationContainer = this._window.findChildByName("duration_container");
    let progressBar = this._window.findChildByName("progress_bar");
    if (durationContainer == null || progressBar == null) return;
    durationContainer.visible = true;
    let bitmapData = new BitmapData(progressBar.width, progressBar.height, false, 0);
    let flashRectangle = new FlashRectangle(
      0,
      0,
      Math.trunc(bitmapData.width * (Number(secondsLeft) / duration)),
      bitmapData.height,
    );
    bitmapData.fillRect(flashRectangle, 2146080);
    progressBar.bitmap = bitmapData;
  }
  onMouseOut = __name((event) => {
    if (!this._isSelected && this._bGCOLOR != null) {
      this._bGCOLOR.visible = false;
    }
    if (this._bGCOLOR != null) {
      this._bGCOLOR.blend = 1;
    }
  }, "onMouseOut");
  onMouseOver = __name((event) => {
    if (!this._isSelected && this._bGCOLOR != null) {
      this._bGCOLOR.visible = true;
      this._bGCOLOR.blend = 0.5;
    }
  }, "onMouseOver");
};
