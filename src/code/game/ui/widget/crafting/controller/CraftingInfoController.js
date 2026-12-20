var CraftingInfoController = class CraftingInfoController {
  constructor(widget) {
    this._widget = widget;
    this._progressBar = new CraftingProgressBarController(this._widget);
  }
  static {
    __name(this, "CraftingInfoController");
  }
  static DEBUG_PROGRESSBAR_TESTING_MODE = false;
  _progressBar;
  _pendingIconListener = null;
  dispose() {
    this.setIconBitmapData();
    this._progressBar?.dispose();
    this._progressBar = null;
    this._widget = null;
  }
  setIconBitmapData() {
    this._pendingIconListener = null;
  }
  setState(e, ...t) {
    if (this._widget?.handler?.container == null) return;
    let r = "";
    let a = "";
    let s = t;
    if (t.length > 0 && Array.isArray(t[0])) {
      s = t[0];
    }
    let localization = this._widget.handler.container.localization;
    let d;
    switch (e) {
      case CraftingInfoStateEnum.DEFAULT_VIEW:
        this.setIconBitmapData();
        r = "${crafting.info.start}";
        this.setButtonVisible(false);
        break;
      case CraftingInfoStateEnum.MIXER_EMPTY:
        this.clearIcon();
        r = "${crafting.info.mixer.empty}";
        this.disableButtonWith("${crafting.status.mixer.notavailable}");
        break;
      case CraftingInfoStateEnum.RECIPE_EMPTY:
        this.clearIcon();
        r = "${crafting.info.product.empty}";
        this.setButtonVisible(false);
        break;
      case CraftingInfoStateEnum.MIXER_HIT:
        this.clearIcon();
        r = "${crafting.info.mixer.hit}";
        this.enableButton();
        break;
      case CraftingInfoStateEnum.MIXER_HIT_PLUS_OTHERS: {
        this.clearIcon();
        let l = s[0] ?? 0;
        r =
          localization?.getLocalization("crafting.info.mixer.hit.plus.others", "crafting.info.mixer.hit.plus.others") ??
          "crafting.info.mixer.hit.plus.others";
        r = r.replace("%number%", String(l));
        this.enableButton();
        break;
      }
      case CraftingInfoStateEnum.MIXER_OTHERS: {
        this.clearIcon();
        let l = s[0] ?? 0;
        r =
          localization?.getLocalization("crafting.info.mixer.others", "crafting.info.mixer.others") ??
          "crafting.info.mixer.others";
        r = r.replace("%number%", String(l));
        this.disableButtonWith("${crafting.status.mixer.notavailable}");
        break;
      }
      case CraftingInfoStateEnum.MIXER_NO_HIT:
        this.clearIcon();
        r = "${crafting.info.mixer.nohit}";
        this.disableButtonWith("${crafting.status.mixer.notavailable}");
        break;
      case CraftingInfoStateEnum.RECIPE_COMPLETE:
        d = s[0] ?? null;
        if (d == null) return;
        this.requestIconFromRoomEngine(d);
        r =
          localization?.getLocalization("crafting.info.product.complete", "crafting.info.product.complete") ??
          "crafting.info.product.complete";
        a = d.localizedName;
        this.enableButton();
        break;
      case CraftingInfoStateEnum.RECIPE_INCOMPLETE:
        d = s[0] ?? null;
        if (d == null) return;
        this.requestIconFromRoomEngine(d);
        r =
          localization?.getLocalization("crafting.info.product.incomplete", "crafting.info.product.incomplete") ??
          "crafting.info.product.incomplete";
        a = d.localizedName;
        this.disableButtonWith("${crafting.status.recipe.incomplete}");
        break;
      case CraftingInfoStateEnum.ITEM_NOT_IN_INVENTORY:
        d = s[0] ?? null;
        if (d == null) return;
        this.requestIconFromRoomEngine(d);
        r =
          localization?.getLocalization("crafting.info.mixer.notininventory", "crafting.info.mixer.notininventory") ??
          "crafting.info.mixer.notininventory";
        r = r.replace("%product%", d.localizedName);
        break;
      case CraftingInfoStateEnum.STATE_CRAFTING_RESULT_OK:
        d = s[0] ?? null;
        if (d == null) return;
        this.requestIconFromRoomEngine(d);
        r =
          localization?.getLocalization("crafting.info.result.ok", "crafting.info.result.ok") ??
          "crafting.info.result.ok";
        a = d.localizedName;
        this.setButtonVisible(false);
        break;
      case CraftingInfoStateEnum.STATE_WORKING:
        this.setIconBitmapData();
        r = "${crafting.info.working}";
        this.setButtonVisible(false);
        break;
    }
    let childByName = this.mainWindow?.findChildByName("info_text1");
    if (childByName != null) {
      childByName.text = r;
    }
    let childByName2 = this.mainWindow?.findChildByName("info_text2");
    if (childByName2 != null) {
      childByName2.text = a;
    }
    false;
  }
  enableButton() {
    this.setButtonVisible(true);
    let childByName = this.mainWindow?.findChildByName("btn_craft");
    if (!(childByName == null || this._widget == null)) {
      if (this._widget.handler.isOwner) {
        childByName.caption = "${crafting.btn.craft}";
        childByName.enable();
        childByName.procedure = this.onCraftTriggered;
      } else {
        childByName.caption = "${crafting.btn.notowner}";
        childByName.disable();
      }
    }
  }
  disableButtonWith(e) {
    this.setButtonVisible(true);
    let childByName = this.mainWindow?.findChildByName("btn_craft");
    if (!(childByName == null || this._widget == null)) {
      if (this._widget.handler.isOwner) {
        childByName.caption = e;
      } else {
        childByName.caption = "${crafting.btn.notowner}";
      }
      childByName.disable();
    }
  }
  craftingSecretRecipesAvailable(e, t) {
    if (t) {
      if (e === 0) {
        this.setState(CraftingInfoStateEnum.MIXER_HIT);
      } else {
        this.setState(CraftingInfoStateEnum.MIXER_HIT_PLUS_OTHERS, e);
      }
    } else {
      if (e > 0) {
        this.setState(CraftingInfoStateEnum.MIXER_OTHERS, e);
      } else {
        this.setState(CraftingInfoStateEnum.MIXER_NO_HIT);
      }
    }
  }
  onCraftTriggered = __name((e, t) => {
    if (e.type === WindowMouseEvent.DOWN) {
      this.showProgressBar();
    }
  }, "onCraftTriggered");
  clearIcon() {
    this.setIconBitmapData();
    this.alignElements(null);
  }
  requestIconFromRoomEngine(furnitureData) {
    this.setIconBitmapData();
    let roomEngine = this._widget?.handler.container?.roomEngine;
    if (roomEngine == null) return;
    let r = {
      imageReady: __name((s, o) => {
        if (this._pendingIconListener !== r) {
          o.dispose();
          return;
        }
        this.setIconBitmapData();
        this.alignElements(o);
      }, "imageReady"),
      imageFailed: __name(() => {
        if (this._pendingIconListener === r) {
          this.clearIcon();
        }
      }, "imageFailed"),
    };
    this._pendingIconListener = r;
    let a = null;
    switch (furnitureData.type) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        a = roomEngine.getFurnitureIcon(furnitureData.id, r);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        a = roomEngine.getWallItemIcon(furnitureData.id, r);
        break;
    }
    if (this._pendingIconListener !== r) {
      a?.data?.dispose();
      return;
    }
    if (a == null || a.id <= 0) {
      this.setIconBitmapData();
    }
    if (a?.data != null) {
      this.alignElements(a.data);
    }
  }
  onIconUpdated() {}
  showProgressBar() {
    if (this._widget?.handler != null) {
      this._widget.handler.craftingInProgress = true;
      this.setButtonVisible(false);
      this._progressBar?.show();
    }
  }
  cancelCrafting() {
    if (this._widget?.handler != null) {
      this._widget.handler.craftingInProgress = false;
    }
    this._progressBar?.hide();
    this.setButtonVisible(true);
  }
  onProgressBarComplete() {
    this._progressBar?.hide();
    if (CraftingInfoController.DEBUG_PROGRESSBAR_TESTING_MODE) {
      this.cancelCrafting();
      return;
    }
    this._widget?.doCrafting();
  }
  alignElements(e) {
    let childByName = this.mainWindow?.findChildByName("furniture_icon");
    if (childByName != null && !childByName.disposed) {
      childByName.bitmap = e;
      this.onIconUpdated();
    } else {
      e?.dispose();
    }
  }
  setButtonVisible(e) {
    let childByName = this.mainWindow?.findChildByName("btn_craft") ?? null;
    if (childByName != null) {
      childByName.visible = e;
    }
  }
  get mainWindow() {
    return this._widget?.window ?? null;
  }
};
