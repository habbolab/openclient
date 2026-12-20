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
  setState(state, ...args) {
    if (this._widget?.handler?.container == null) return;
    let infoText = "";
    let itemName = "";
    let stateArgs = args;
    if (args.length > 0 && Array.isArray(args[0])) {
      stateArgs = args[0];
    }
    let localization = this._widget.handler.container.localization;
    let furnitureData;
    switch (state) {
      case CraftingInfoStateEnum.DEFAULT_VIEW:
        this.setIconBitmapData();
        infoText = "${crafting.info.start}";
        this.setButtonVisible(false);
        break;
      case CraftingInfoStateEnum.MIXER_EMPTY:
        this.clearIcon();
        infoText = "${crafting.info.mixer.empty}";
        this.disableButtonWith("${crafting.status.mixer.notavailable}");
        break;
      case CraftingInfoStateEnum.RECIPE_EMPTY:
        this.clearIcon();
        infoText = "${crafting.info.product.empty}";
        this.setButtonVisible(false);
        break;
      case CraftingInfoStateEnum.MIXER_HIT:
        this.clearIcon();
        infoText = "${crafting.info.mixer.hit}";
        this.enableButton();
        break;
      case CraftingInfoStateEnum.MIXER_HIT_PLUS_OTHERS: {
        this.clearIcon();
        let otherCount = stateArgs[0] ?? 0;
        infoText =
          localization?.getLocalization("crafting.info.mixer.hit.plus.others", "crafting.info.mixer.hit.plus.others") ??
          "crafting.info.mixer.hit.plus.others";
        infoText = infoText.replace("%number%", String(otherCount));
        this.enableButton();
        break;
      }
      case CraftingInfoStateEnum.MIXER_OTHERS: {
        this.clearIcon();
        let otherCount = stateArgs[0] ?? 0;
        infoText =
          localization?.getLocalization("crafting.info.mixer.others", "crafting.info.mixer.others") ??
          "crafting.info.mixer.others";
        infoText = infoText.replace("%number%", String(otherCount));
        this.disableButtonWith("${crafting.status.mixer.notavailable}");
        break;
      }
      case CraftingInfoStateEnum.MIXER_NO_HIT:
        this.clearIcon();
        infoText = "${crafting.info.mixer.nohit}";
        this.disableButtonWith("${crafting.status.mixer.notavailable}");
        break;
      case CraftingInfoStateEnum.RECIPE_COMPLETE:
        furnitureData = stateArgs[0] ?? null;
        if (furnitureData == null) return;
        this.requestIconFromRoomEngine(furnitureData);
        infoText =
          localization?.getLocalization("crafting.info.product.complete", "crafting.info.product.complete") ??
          "crafting.info.product.complete";
        itemName = furnitureData.localizedName;
        this.enableButton();
        break;
      case CraftingInfoStateEnum.RECIPE_INCOMPLETE:
        furnitureData = stateArgs[0] ?? null;
        if (furnitureData == null) return;
        this.requestIconFromRoomEngine(furnitureData);
        infoText =
          localization?.getLocalization("crafting.info.product.incomplete", "crafting.info.product.incomplete") ??
          "crafting.info.product.incomplete";
        itemName = furnitureData.localizedName;
        this.disableButtonWith("${crafting.status.recipe.incomplete}");
        break;
      case CraftingInfoStateEnum.ITEM_NOT_IN_INVENTORY:
        furnitureData = stateArgs[0] ?? null;
        if (furnitureData == null) return;
        this.requestIconFromRoomEngine(furnitureData);
        infoText =
          localization?.getLocalization("crafting.info.mixer.notininventory", "crafting.info.mixer.notininventory") ??
          "crafting.info.mixer.notininventory";
        infoText = infoText.replace("%product%", furnitureData.localizedName);
        break;
      case CraftingInfoStateEnum.STATE_CRAFTING_RESULT_OK:
        furnitureData = stateArgs[0] ?? null;
        if (furnitureData == null) return;
        this.requestIconFromRoomEngine(furnitureData);
        infoText =
          localization?.getLocalization("crafting.info.result.ok", "crafting.info.result.ok") ??
          "crafting.info.result.ok";
        itemName = furnitureData.localizedName;
        this.setButtonVisible(false);
        break;
      case CraftingInfoStateEnum.STATE_WORKING:
        this.setIconBitmapData();
        infoText = "${crafting.info.working}";
        this.setButtonVisible(false);
        break;
    }
    let infoText1 = this.mainWindow?.findChildByName("info_text1");
    if (infoText1 != null) {
      infoText1.text = infoText;
    }
    let itemNameText = this.mainWindow?.findChildByName("info_text2");
    if (itemNameText != null) {
      itemNameText.text = itemName;
    }
    false;
  }
  enableButton() {
    this.setButtonVisible(true);
    let buttonCraft = this.mainWindow?.findChildByName("btn_craft");
    if (!(buttonCraft == null || this._widget == null)) {
      if (this._widget.handler.isOwner) {
        buttonCraft.caption = "${crafting.btn.craft}";
        buttonCraft.enable();
        buttonCraft.procedure = this.onCraftTriggered;
      } else {
        buttonCraft.caption = "${crafting.btn.notowner}";
        buttonCraft.disable();
      }
    }
  }
  disableButtonWith(caption) {
    this.setButtonVisible(true);
    let buttonCraft = this.mainWindow?.findChildByName("btn_craft");
    if (!(buttonCraft == null || this._widget == null)) {
      if (this._widget.handler.isOwner) {
        buttonCraft.caption = caption;
      } else {
        buttonCraft.caption = "${crafting.btn.notowner}";
      }
      buttonCraft.disable();
    }
  }
  craftingSecretRecipesAvailable(otherCount, hasHit) {
    if (hasHit) {
      if (otherCount === 0) {
        this.setState(CraftingInfoStateEnum.MIXER_HIT);
      } else {
        this.setState(CraftingInfoStateEnum.MIXER_HIT_PLUS_OTHERS, otherCount);
      }
    } else {
      if (otherCount > 0) {
        this.setState(CraftingInfoStateEnum.MIXER_OTHERS, otherCount);
      } else {
        this.setState(CraftingInfoStateEnum.MIXER_NO_HIT);
      }
    }
  }
  onCraftTriggered = __name((event, target) => {
    if (event.type === WindowMouseEvent.DOWN) {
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
    let listener = {
      imageReady: __name((id, bitmapData) => {
        if (this._pendingIconListener !== listener) {
          bitmapData.dispose();
          return;
        }
        this.setIconBitmapData();
        this.alignElements(bitmapData);
      }, "imageReady"),
      imageFailed: __name(() => {
        if (this._pendingIconListener === listener) {
          this.clearIcon();
        }
      }, "imageFailed"),
    };
    this._pendingIconListener = listener;
    let icon = null;
    switch (furnitureData.type) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        icon = roomEngine.getFurnitureIcon(furnitureData.id, listener);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        icon = roomEngine.getWallItemIcon(furnitureData.id, listener);
        break;
    }
    if (this._pendingIconListener !== listener) {
      icon?.data?.dispose();
      return;
    }
    if (icon == null || icon.id <= 0) {
      this.setIconBitmapData();
    }
    if (icon?.data != null) {
      this.alignElements(icon.data);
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
  alignElements(bitmapData) {
    let furnitureIcon = this.mainWindow?.findChildByName("furniture_icon");
    if (furnitureIcon != null && !furnitureIcon.disposed) {
      furnitureIcon.bitmap = bitmapData;
      this.onIconUpdated();
    } else {
      bitmapData?.dispose();
    }
  }
  setButtonVisible(visible) {
    let buttonCraft = this.mainWindow?.findChildByName("btn_craft") ?? null;
    if (buttonCraft != null) {
      buttonCraft.visible = visible;
    }
  }
  get mainWindow() {
    return this._widget?.window ?? null;
  }
};
