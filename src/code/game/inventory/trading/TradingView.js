var TradingView = class TradingView {
  constructor(tradingModel, windowManager, assetSource, roomEngine, localization, soundManager) {
    this._tradingModel = tradingModel;
    this._windowManager = windowManager;
    this._assetSource = assetSource;
    this._roomEngine = roomEngine;
    this._localization = localization;
    this._soundManager = soundManager;
    let itemPopupXml = this._assetSource?.getAssetByName("item_popup_xml");
    let itemPopupWindow =
      itemPopupXml?.content != null ? this._windowManager?.buildFromXML(itemPopupXml.content) : null;
    if (itemPopupWindow != null) {
      itemPopupWindow.visible = false;
      this._itemPopupCtrl = new ItemPopupCtrl(
        itemPopupWindow,
        this._assetSource,
        this._windowManager,
        this._tradingModel?.getInventory() ?? null,
      );
    }
    this._soundManager?.events.addEventListener?.("SIR_TRAX_SONG_INFO_RECEIVED", this.onSongInfoReceivedEvent);
  }
  static {
    __name(this, "TradingView");
  }
  static ALERT_SCAM = 0;
  static ALERT_OTHER_CANCELLED = 1;
  static ALERT_ALREADY_OPEN = 2;
  static TRADE_UI_SPACING = 7;
  _disposed = false;
  _visible = false;
  _windowFull = null;
  _windowMin = null;
  _timer = null;
  _selection = null;
  _isMinimized = false;
  _itemPopupCtrl = null;
  _waitingSongInfo = [-1, null, false];
  get disposed() {
    return this._disposed;
  }
  get visible() {
    return this._visible;
  }
  get windowManager() {
    if (this._windowManager == null) throw new Error("TradingView has been disposed.");
    return this._windowManager;
  }
  dispose() {
    if (!this._disposed) {
      this._windowFull?.dispose();
      this._windowFull = null;
      this._windowMin?.dispose();
      this._windowMin = null;
      if (this._timer != null) {
        this._timer.removeEventListener(TimerEvent.TIMER, this.timerEventHandler);
        this._timer.stop();
        this._timer = null;
      }
      this._itemPopupCtrl?.dispose();
      this._itemPopupCtrl = null;
      this._soundManager?.events.removeEventListener?.("SIR_TRAX_SONG_INFO_RECEIVED", this.onSongInfoReceivedEvent);
      this._soundManager = null;
      this._tradingModel = null;
      this._windowManager = null;
      this._assetSource = null;
      this._roomEngine = null;
      this._localization = null;
      this._selection = null;
      this._waitingSongInfo = null;
      this._disposed = true;
    }
  }
  setup(ownUserId, ownUserCanTrade, otherUserId, otherUserCanTrade) {
    this.setMinimized(false);
    this.hideOwnUserNotification();
    this.hideOtherUserNotification();
    if (!ownUserCanTrade && !otherUserCanTrade) {
      this.showInfoMessage("${inventory.trading.warning.both_accounts_disabled}");
      this.showOwnUserNotification("");
      this.showOtherUserNotification("");
    } else {
      if (!ownUserCanTrade) {
        this.showOwnUserNotification("${inventory.trading.warning.own_account_disabled}");
      }
      if (!otherUserCanTrade) {
        this.showOtherUserNotification("${inventory.trading.warning.others_account_disabled}");
      }
    }
  }
  getWindowContainer() {
    if (this._windowFull == null) {
      this._windowFull = this.createNormalWindow();
      this.showHighlightInfo(null);
    }
    if (this._windowMin == null) {
      this._windowMin = this.createMinimizedWindow();
    }
    return this._isMinimized ? this._windowMin : (this.resizeWindow(true), this._windowFull);
  }
  setMinimized(isMinimized = false) {
    this._isMinimized = isMinimized;
  }
  updateItemList(userId) {
    if (this._windowFull == null || this._tradingModel == null) return;
    let isOtherUser = userId === this._tradingModel.otherUserId;
    let items = isOtherUser ? this._tradingModel.otherUserItems : this._tradingModel.ownUserItems;
    let nftItems = isOtherUser ? this._tradingModel.otherUserNftItems : this._tradingModel.ownUserNftItems;
    let itemGrid = isOtherUser ? this.getOtherUsersItemGrid() : this.getOwnUsersItemGrid();
    if (itemGrid != null) {
      TradingView.updateItemsGrid(itemGrid, items, nftItems);
    }
    this.updateActionState();
  }
  clearItemLists() {
    this.clearGrid(this.getOwnUsersItemGrid());
    this.clearGrid(this.getOtherUsersItemGrid());
  }
  updateUserInterface() {
    if (this._windowFull == null || this._tradingModel == null) return;
    this.updateActionState();
    let otherUserName = this._windowFull.findChildByTag("OTHER_USER_NAME");
    if (otherUserName != null) {
      otherUserName.text = this._tradingModel.otherUserName;
    }
    let ownUserLock = this._windowFull.findChildByTag("OWN_USER_LOCK");
    if (ownUserLock != null) {
      ownUserLock.assetUri = this._tradingModel.ownUserAccepts
        ? "inventory_trading_trading_locked_icon"
        : "inventory_trading_trading_unlocked_icon";
    }
    let otherUserLock = this._windowFull.findChildByTag("OTHER_USER_LOCK");
    if (otherUserLock != null) {
      otherUserLock.assetUri = this._tradingModel.otherUserAccepts
        ? "inventory_trading_trading_locked_icon"
        : "inventory_trading_trading_unlocked_icon";
    }
  }
  updateActionState() {
    if (this._windowFull == null || this._tradingModel == null) return;
    let buttonAccept = this._windowFull.findChildByName("button_accept");
    let buttonCancel = this._windowFull.findChildByName("button_cancel");
    switch (
      (this._tradingModel.getInventory().getBoolean("trading.warning.enabled") &&
        (this._tradingModel.isCreditFurniPresent()
          ? this.showHighlightInfo(
              this._localization?.getLocalization(
                "inventory.trading.warning.credits",
                "inventory.trading.warning.credits",
              ) ?? "inventory.trading.warning.credits",
            )
          : this.showHighlightInfo(null)),
      this.showSilverFeeInfo(
        this._tradingModel.requiredSilverFee,
        this._tradingModel.playerSilver,
        this._tradingModel.otherPlayerSilver,
      ),
      this.showOwnOfferInfo(this._tradingModel.ownUserNumItemsTotal, this._tradingModel.ownUserNumCredits),
      this.showOtherOfferInfo(this._tradingModel.otherUserNumItemsTotal, this._tradingModel.otherUserNumCredits),
      this._tradingModel.state)
    ) {
      case TradingModel.TRADING_STATE_READY:
        this.setWindowEnabled(
          buttonAccept,
          (this._tradingModel.otherHasAnyOffer || this._tradingModel.ownHasAnyOffer) &&
            this._tradingModel.tradeFeeReached(),
        );
        if (buttonAccept != null) {
          buttonAccept.caption = "${inventory.trading.accept}";
        }
        break;
      case TradingModel.TRADING_STATE_RUNNING:
        this.setWindowEnabled(
          buttonAccept,
          (this._tradingModel.otherHasAnyOffer || this._tradingModel.ownHasAnyOffer) &&
            this._tradingModel.tradeFeeReached(),
        );
        if (buttonAccept != null) {
          buttonAccept.caption = this._tradingModel.ownUserAccepts
            ? "${inventory.trading.modify}"
            : "${inventory.trading.accept}";
        }
        this.showInfoMessage("${inventory.trading.info.add}");
        break;
      case TradingModel.TRADING_STATE_COUNTDOWN:
        this.setWindowEnabled(buttonAccept, false);
        if (buttonAccept != null) {
          buttonAccept.caption = "${inventory.trading.countdown}";
        }
        this.showInfoMessage("${inventory.trading.info.confirm}");
        break;
      case TradingModel.TRADING_STATE_CONFIRMING:
        this.setWindowEnabled(buttonAccept, true);
        if (buttonAccept != null) {
          buttonAccept.caption = "${inventory.trading.confirm}";
        }
        this.showInfoMessage("${inventory.trading.info.confirm}");
        break;
      case TradingModel.TRADING_STATE_CONFIRMED:
        this.setWindowEnabled(buttonAccept, false);
        this.showInfoMessage("${inventory.trading.info.waiting}");
        break;
      case TradingModel.TRADING_STATE_COMPLETED:
        this.setWindowEnabled(buttonAccept, false);
        if (buttonAccept != null) {
          buttonAccept.caption = "${inventory.trading.accept}";
        }
        this.showInfoMessage("${inventory.trading.info.confirm}");
        break;
      case TradingModel.TRADING_STATE_CANCELLED:
        break;
      default:
        throw new Error(`Unknown trading progress state: "${this._tradingModel.state}"`);
    }
    InventoryUtil.disableButton(buttonCancel, this._tradingModel.isConfirmingWeb3Trade());
  }
  showInfoMessage(message) {
    let helpText = this._windowFull?.findChildByName("help_text");
    if (helpText != null) {
      helpText.text = message;
      helpText.visible = true;
    }
  }
  showOwnUserNotification(message) {
    let infoText0 = this._windowFull?.findChildByName("info_text_0");
    let itemGrid0 = this._windowFull?.findChildByName("item_grid_0");
    if (infoText0 != null) {
      infoText0.text = message;
      infoText0.visible = true;
    }
    if (itemGrid0 != null) {
      itemGrid0.visible = false;
    }
  }
  hideOwnUserNotification() {
    let infoText0 = this._windowFull?.findChildByName("info_text_0");
    let itemGrid0 = this._windowFull?.findChildByName("item_grid_0");
    if (infoText0 != null) {
      infoText0.visible = false;
    }
    if (itemGrid0 != null) {
      itemGrid0.visible = true;
    }
  }
  showOtherUserNotification(message) {
    let infoText1 = this._windowFull?.findChildByName("info_text_1");
    let itemGrid1 = this._windowFull?.findChildByName("item_grid_1");
    if (infoText1 != null) {
      infoText1.text = message;
      infoText1.visible = true;
    }
    if (itemGrid1 != null) {
      itemGrid1.visible = false;
    }
  }
  hideOtherUserNotification() {
    let infoText1 = this._windowFull?.findChildByName("info_text_1");
    let itemGrid1 = this._windowFull?.findChildByName("item_grid_1");
    if (infoText1 != null) {
      infoText1.visible = false;
    }
    if (itemGrid1 != null) {
      itemGrid1.visible = true;
    }
  }
  alertTradeOpenFailed(tradeOpenFailedEvent) {
    let localizationKey = `inventory.trading.openfail.${tradeOpenFailedEvent.getParser().reason}`;
    this._windowManager?.registerLocalizationParameter(
      localizationKey,
      "otherusername",
      tradeOpenFailedEvent.getParser().otherUserName,
    );
    this._windowManager?.simpleAlert(
      "${inventory.trading.openfail.title}",
      "${inventory.trading.openfail.caption}",
      `\${${localizationKey}}`,
    );
  }
  alertPopup(alertType) {
    switch (alertType) {
      case TradingView.ALERT_SCAM:
        this._windowManager?.alert(
          "${inventory.trading.notification.title}",
          "${inventory.trading.warning.other_not_offering}",
          0,
          this.onTradingAlert,
        );
        break;
      case TradingView.ALERT_OTHER_CANCELLED:
        this._windowManager?.alert(
          "${inventory.trading.notification.title}",
          "${inventory.trading.info.closed}",
          0,
          this.onTradingAlert,
        );
        break;
      case TradingView.ALERT_ALREADY_OPEN:
        this._windowManager?.alert(
          "${inventory.trading.notification.title}",
          "${inventory.trading.info.already_open}",
          0,
          this.onTradingAlert,
        );
        break;
    }
  }
  startConfirmCountdown() {
    if (this._timer == null) {
      this._timer = new Timer(1e3, 3);
      this._timer.addEventListener(TimerEvent.TIMER, this.timerEventHandler);
    }
    this._timer.reset();
    this._timer.repeatCount = 3;
    this._timer.start();
    this._windowManager?.registerLocalizationParameter("inventory.trading.countdown", "counter", "3");
    this.updateUserInterface();
  }
  cancelConfirmCountdown() {
    this._timer?.reset();
  }
  imageReady(callbackId, bitmapData) {
    if (this._tradingModel == null) return;
    let iconUpdated = false;
    for (let item of this._tradingModel.ownUserItems.getValues())
      if (item.iconCallbackId === callbackId) {
        item.iconImage = bitmapData;
        iconUpdated = true;
      }
    if (iconUpdated) {
      this.updateItemList(this._tradingModel.ownUserId);
    }
    iconUpdated = false;
    for (let item of this._tradingModel.otherUserItems.getValues())
      if (item.iconCallbackId === callbackId) {
        item.iconImage = bitmapData;
        iconUpdated = true;
      }
    if (iconUpdated) {
      this.updateItemList(this._tradingModel.otherUserId);
    }
  }
  imageFailed(callbackId) {}
  setSelection(selection) {
    this.clearTradeSelection();
    if (selection != null) {
      this._selection = selection;
      this._selection.isSelected = true;
    }
  }
  clearTradeSelection() {
    if (this._selection != null) {
      this._selection.isSelected = false;
      this._selection = null;
    }
  }
  static updateItemsGrid(itemGridWindow, items, nftItems = null) {
    let index = 0;
    for (; index < items.length; index++) {
      let withIndex = items.getWithIndex(index);
      let gridItem = itemGridWindow.getGridItemAt(index);
      if (gridItem != null) {
        for (gridItem.id = index; gridItem.numChildren > 0;) gridItem.removeChildAt(0);
        if (withIndex?.window != null) {
          let itemView = TradingView.fixItemWindow(withIndex.window);
          gridItem.addChild(itemView);
          itemView.id = index;
          withIndex.removeIntervalProcedure();
        }
      }
    }
    if (nftItems != null) {
      let nftStartIndex = index;
      for (; index < nftStartIndex + nftItems.length; index++) {
        let withIndex = nftItems.getWithIndex(index - nftStartIndex);
        let gridItem = itemGridWindow.getGridItemAt(index);
        if (gridItem != null) {
          for (gridItem.id = index; gridItem.numChildren > 0;) gridItem.removeChildAt(0);
          if (withIndex?.window != null) {
            let itemView = TradingView.fixItemWindow(withIndex.window);
            gridItem.addChild(itemView);
            itemView.id = index;
            withIndex.removeIntervalProcedure();
          }
        }
      }
    }
    for (; index < itemGridWindow.numGridItems; index++) {
      let gridItem = itemGridWindow.getGridItemAt(index);
      if (gridItem != null) {
        for (gridItem.id = index; gridItem.numChildren > 0;) gridItem.removeChildAt(0);
        gridItem.invalidate();
      }
    }
  }
  static thumbEventProc(
    windowEvent,
    windowModel,
    isOwnItems,
    tradingModel,
    ownItems,
    ownNftItems,
    otherItems,
    otherNftItems,
    itemPopupCtrl,
    localizationManager,
    soundManagerFlash10,
    waitingSongInfo,
  ) {
    if (tradingModel == null || itemPopupCtrl == null) return;
    let itemGroup = null;
    let nftItem = null;
    let type = windowEvent?.type;
    if (isOwnItems && type === WindowMouseEvent.CLICK) {
      tradingModel.requestRemoveItemFromTrading(windowModel.id);
    }
    if (type === WindowMouseEvent.OVER) {
      let itemCount = 0;
      if (isOwnItems) {
        itemCount = ownItems?.length ?? 0;
        if (windowModel.id >= itemCount && ownNftItems != null) {
          nftItem = ownNftItems.getWithIndex(windowModel.id - itemCount);
        } else {
          itemGroup = ownItems?.getWithIndex(windowModel.id) ?? null;
        }
      } else {
        itemCount = otherItems?.length ?? 0;
        if (windowModel.id >= itemCount && otherNftItems != null) {
          nftItem = otherNftItems.getWithIndex(windowModel.id - itemCount);
        } else {
          itemGroup = otherItems?.getWithIndex(windowModel.id) ?? null;
        }
      }
      if (nftItem != null) {
        let renderableItem = nftItem.renderableItem;
        let productName = tradingModel.getInventory().habboCatalog?.collectorHub.getProductName(renderableItem) ?? "";
        itemPopupCtrl.updateContent(windowModel, productName, null, renderableItem);
        itemPopupCtrl.show();
        return;
      }
      if (itemGroup == null) return;
      let creditItem = itemGroup instanceof CreditTradingItem ? itemGroup : null;
      if (creditItem != null && !isOwnItems) {
        itemPopupCtrl.updateContent(
          windowModel,
          creditItem.getItemTooltipText(),
          creditItem.iconImage,
          null,
          null,
          ItemPopupCtrl.LOCATION_RIGHT,
          false,
        );
        itemPopupCtrl.show();
        return;
      }
      let item = itemGroup.peek();
      if (item == null) return;
      let itemImage = tradingModel.getInventory().getItemImage(item);
      let itemName = item.isWallItem ? `\${wallItem.name.${item.type}}` : `\${roomItem.name.${item.type}}`;
      if (item.category === FurniCategory.POSTER) {
        itemName = `\${poster_${item.stuffData.getLegacyString()}_name}`;
      }
      if (item.category === FurniCategory.ECOTRON_BOX) {
        let date = new Date(item.creationYear, item.creationMonth - 1, item.creationDay);
        itemName = `${localizationManager?.getLocalization(`roomItem.name.${item.type}`) ?? itemName} ${date.toLocaleDateString()}`;
      }
      if (item.category === FurniCategory.TRAX_SONG && soundManagerFlash10 != null) {
        itemName = TradingView.getTraxSongFurniName(
          localizationManager,
          soundManagerFlash10,
          itemGroup,
          itemName,
          waitingSongInfo,
          true,
          windowModel.id,
          isOwnItems,
        );
      }
      itemPopupCtrl.updateContent(
        windowModel,
        itemName,
        itemImage,
        null,
        itemGroup.peek()?.stuffData ?? null,
        ItemPopupCtrl.LOCATION_RIGHT,
        TradingView.isExternalImageType(tradingModel.getInventory(), item),
      );
      itemPopupCtrl.show();
    } else if (type === WindowMouseEvent.OUT) {
      itemPopupCtrl.hideDelayed();
    }
  }
  static isExternalImageType(inventory, item) {
    return !!inventory.getFurnitureData(item.type, ProductTypeEnum.PRODUCT_TYPE_ITEM)?.isExternalImageType;
  }
  static getTraxSongFurniName(
    localizationManager,
    soundManagerFlash10,
    itemGroup,
    groupItem,
    waitingSongInfo,
    shouldRequestSongInfo,
    itemIndex = -1,
    isOwnItems = false,
  ) {
    let item = itemGroup.peek();
    if (item == null) return groupItem;
    let songInfo = soundManagerFlash10.getSongInfo(item.extra);
    return songInfo != null
      ? (localizationManager?.registerParameter("songdisc.info", "name", songInfo.name),
        localizationManager?.registerParameter("songdisc.info", "author", songInfo.creator),
        localizationManager?.getLocalization("songdisc.info") ?? groupItem)
      : (shouldRequestSongInfo &&
          waitingSongInfo != null &&
          ((waitingSongInfo[0] = itemIndex),
          (waitingSongInfo[1] = itemGroup),
          (waitingSongInfo[2] = isOwnItems),
          soundManagerFlash10.requestSongInfoWithoutSamples(item.extra)),
        groupItem);
  }
  onTradingAlert = __name((...args) => {
    args[0]?.dispose();
  }, "onTradingAlert");
  showHighlightInfo(text) {
    if (this._windowFull == null) return;
    let infoBorderHighlighted = this._windowFull.findChildByName("info_border_highlighted");
    let infoTextHighlighted = this._windowFull.findChildByName("info_text_highlighted");
    if (infoBorderHighlighted != null) {
      infoBorderHighlighted.visible = text != null;
    }
    if (infoTextHighlighted != null) {
      infoTextHighlighted.visible = text != null;
      if (text != null) {
        infoTextHighlighted.text = text;
      }
    }
    this.resizeWindow();
  }
  showSilverFeeInfo(requiredFee, playerSilver, otherSilver) {
    let silverFeeContainer = this.silverFeeContainer;
    if (silverFeeContainer == null || this._tradingModel == null) return;
    silverFeeContainer.visible = this._tradingModel.isWeb3Trade();
    if (this.yourSilver != null) {
      this.yourSilver.text = String(playerSilver);
    }
    if (this.otherSilver != null) {
      this.otherSilver.text = String(otherSilver);
    }
    let totalSilver = playerSilver + otherSilver;
    let feeColor = requiredFee <= totalSilver ? "000000" : "AC232A";
    if (this.silverProgress != null) {
      this.silverProgress.htmlText = `<font color="#${feeColor}">${totalSilver}</font>/${requiredFee}`;
    }
    let canEditFee =
      this._tradingModel.state === TradingModel.TRADING_STATE_READY ||
      this._tradingModel.state === TradingModel.TRADING_STATE_RUNNING;
    if (this.feeMinusButton != null) {
      InventoryUtil.disableButton(this.feeMinusButton, playerSilver <= 0 || !canEditFee);
    }
    if (this.feePlusButton != null) {
      let activityPointsForType =
        this._tradingModel
          .getInventory()
          .habboCatalog?.getPurse()
          ?.getActivityPointsForType(ActivityPointTypeEnum.SILVER) ?? 0;
      InventoryUtil.disableButton(
        this.feePlusButton,
        playerSilver + otherSilver >= requiredFee || playerSilver >= activityPointsForType || !canEditFee,
      );
    }
    if (this._tradingModel.isWeb3Trade() && this.silverFeeInfoText != null) {
      let infoKey =
        requiredFee <= 0 ? "inventory.trading.note_silver_fee_free_temporarily" : "inventory.trading.note_silver_fee";
      this.silverFeeInfoText.text = this._localization?.getLocalization(infoKey) ?? infoKey;
    }
    this.resizeWindow();
  }
  resizeWindow(resetLayout = true) {
    if (this._windowFull != null) {
      InventoryUtil.moveAllChildrenToColumn(this._windowFull, TradingView.TRADE_UI_SPACING, !resetLayout);
      this._windowFull.height = InventoryUtil.getLowestPoint(this._windowFull);
      this._tradingModel?.getInventory().view?.resizeToFitContents();
    }
  }
  showOwnOfferInfo(itemCount, creditCount) {
    this.showOfferInfo("content_text_1_a", itemCount, "content_text_1_b", creditCount);
  }
  showOtherOfferInfo(itemCount, creditCount) {
    this.showOfferInfo("content_text_2_a", itemCount, "content_text_2_b", creditCount);
  }
  showOfferInfo(itemTextName, itemCount, creditTextName, creditCount) {
    if (
      !(this._tradingModel?.getInventory().getBoolean("trading.warning.enabled") ?? false) ||
      this._windowFull == null
    )
      return;
    let itemText = this._windowFull.findChildByName(itemTextName);
    if (itemText != null) {
      this._localization?.registerParameter("inventory.trading.info.itemcount", "value", String(itemCount));
      itemText.text =
        this._localization?.getLocalization("inventory.trading.info.itemcount") ?? "inventory.trading.info.itemcount";
    }
    let creditText = this._windowFull.findChildByName(creditTextName);
    if (creditText != null) {
      this._localization?.registerParameter("inventory.trading.info.creditvalue", "value", String(creditCount));
      creditText.text =
        this._localization?.getLocalization("inventory.trading.info.creditvalue") ??
        "inventory.trading.info.creditvalue";
    }
  }
  setWindowEnabled(targetWindow, enabled) {
    if (targetWindow != null) {
      if (enabled) {
        targetWindow.enable();
      } else {
        targetWindow.disable();
      }
    }
  }
  timerEventHandler = __name(() => {
    if (this._timer != null) {
      this._windowManager?.registerLocalizationParameter(
        "inventory.trading.countdown",
        "counter",
        String(3 - this._timer.currentCount),
      );
      if (this._timer.currentCount === 3) {
        this._tradingModel?.confirmCountdownReady();
        this._timer.reset();
      }
    }
  }, "timerEventHandler");
  onSongInfoReceivedEvent = __name((...args) => {
    let songInfoEvent = args[0];
    if (songInfoEvent == null || this._waitingSongInfo == null || this._tradingModel == null) return;
    let [waitingSongInfo, waitingGroupItem, isOwnItem] = this._waitingSongInfo;
    this._waitingSongInfo = [-1, null, false];
    if (waitingGroupItem == null) return;
    let item = waitingGroupItem.peek();
    if (item == null) return;
    if (item.extra !== songInfoEvent.id) {
      this._waitingSongInfo = [waitingSongInfo, waitingGroupItem, isOwnItem];
      return;
    }
    if (
      (isOwnItem ? this._tradingModel.ownUserItems : this._tradingModel.otherUserItems).getWithIndex(
        waitingSongInfo,
      ) !== waitingGroupItem
    )
      return;
    let traxSongFurniName = TradingView.getTraxSongFurniName(
      this._localization,
      this._soundManager?.musicController,
      waitingGroupItem,
      "",
      this._waitingSongInfo,
      false,
    );
    let itemImage = this._tradingModel.getInventory().getItemImage(item);
    let gridItem = isOwnItem
      ? this.getOwnUsersItemGrid()?.getGridItemAt(waitingSongInfo)
      : this.getOtherUsersItemGrid()?.getGridItemAt(waitingSongInfo);
    if (gridItem != null) {
      this._itemPopupCtrl?.updateContent(gridItem, traxSongFurniName, itemImage);
    }
  }, "onSongInfoReceivedEvent");
  static fixItemWindow(itemWindow) {
    itemWindow.height = 40;
    itemWindow.width = 40;
    for (let i = 0; i < itemWindow.numChildren; i++) {
      let child = itemWindow.getChildAt(i);
      if (child != null) {
        child.rectangle = new FlashRectangle(0, 0, 40, 40);
      }
    }
    return itemWindow;
  }
  clearGrid(grid) {
    if (grid != null)
      for (let i = 0; i < grid.numGridItems; i++) {
        let gridItem = grid.getGridItemAt(i);
        if (gridItem != null) for (gridItem.id = i; gridItem.numChildren > 0;) gridItem.removeChildAt(0);
      }
  }
  getOwnUsersItemGrid() {
    return this._windowFull?.findChildByTag("OWN_USER_GRID");
  }
  getOtherUsersItemGrid() {
    return this._windowFull?.findChildByTag("OTHER_USER_GRID");
  }
  createNormalWindow() {
    let content = this._assetSource?.getAssetByName("inventory_trading_xml")?.content;
    let tradingWindow = content != null ? this._windowManager?.buildFromXML(content) : null;
    return tradingWindow == null
      ? null
      : (this.setGridThumbProcedure(tradingWindow.findChildByTag("OWN_USER_GRID"), this.ownThumbEventProc),
        this.setGridThumbProcedure(tradingWindow.findChildByTag("OTHER_USER_GRID"), this.othersThumbEventProc),
        (tradingWindow.procedure = this.windowEventProc),
        tradingWindow);
  }
  createMinimizedWindow() {
    let content = this._assetSource?.getAssetByName("inventory_trading_minimized_xml")?.content;
    let minimizedWindow = content != null ? this._windowManager?.buildFromXML(content) : null;
    if (minimizedWindow != null) {
      minimizedWindow.procedure = this.windowMininizedEventProc;
    }
    return minimizedWindow;
  }
  setGridThumbProcedure(grid, procedure) {
    if (grid != null)
      for (let i = 0; i < grid.numGridItems; i++) {
        let gridItem = grid.getGridItemAt(i);
        if (gridItem != null) {
          gridItem.id = i;
          gridItem.procedure = procedure;
          gridItem.addEventListener(WindowMouseEvent.OVER, procedure);
          gridItem.addEventListener(WindowMouseEvent.OUT, procedure);
        }
      }
  }
  windowMininizedEventProc = __name((...args) => {
    let windowEvent = args[0];
    let windowModel = args[1];
    if (
      !(windowEvent == null || windowModel == null) &&
      !(windowEvent.type !== WindowMouseEvent.CLICK || this._tradingModel == null)
    )
      switch (windowModel.name) {
        case "button_continue":
          this._tradingModel.requestFurniViewOpen();
          break;
        case "button_cancel":
          this._tradingModel.requestCancelTrading();
          break;
      }
  }, "windowMininizedEventProc");
  windowEventProc = __name((...args) => {
    let windowEvent = args[0];
    let windowModel = args[1];
    if (
      !(windowEvent == null || windowModel == null) &&
      !(windowEvent.type !== WindowMouseEvent.CLICK || this._tradingModel == null)
    )
      switch (windowModel.name) {
        case "button_accept":
          switch (this._tradingModel.state) {
            case TradingModel.TRADING_STATE_RUNNING:
              if (
                this._tradingModel.otherUserItems.length === 0 &&
                this._tradingModel.otherUserNftItems.length === 0 &&
                !this._tradingModel.ownUserAccepts
              ) {
                this.alertPopup(TradingView.ALERT_SCAM);
              }
              if (this._tradingModel.ownUserAccepts) {
                this._tradingModel.requestUnacceptTrading();
              } else {
                this._tradingModel.requestAcceptTrading();
              }
              break;
            case TradingModel.TRADING_STATE_CONFIRMING:
              windowModel.disable();
              this._tradingModel.requestConfirmAcceptTrading();
              break;
          }
          break;
        case "button_cancel":
          switch (this._tradingModel.state) {
            case TradingModel.TRADING_STATE_RUNNING:
              this._tradingModel.requestCancelTrading();
              break;
            case TradingModel.TRADING_STATE_CONFIRMING:
              this._tradingModel.requestConfirmDeclineTrading();
              break;
          }
          break;
        case "silver_minus_button":
          this._tradingModel.addSilverFee(false);
          break;
        case "silver_plus_button":
          this._tradingModel.addSilverFee(true);
          break;
      }
  }, "windowEventProc");
  ownThumbEventProc = __name((...args) => {
    let windowEvent = args[0];
    let windowModel = args[1];
    if (!(windowEvent == null || windowModel == null)) {
      TradingView.thumbEventProc(
        windowEvent,
        windowModel,
        true,
        this._tradingModel,
        this._tradingModel?.ownUserItems ?? null,
        this._tradingModel?.ownUserNftItems ?? null,
        this._tradingModel?.otherUserItems ?? null,
        this._tradingModel?.otherUserNftItems ?? null,
        this._itemPopupCtrl,
        this._localization,
        this._soundManager?.musicController ?? null,
        this._waitingSongInfo,
      );
    }
  }, "ownThumbEventProc");
  othersThumbEventProc = __name((...args) => {
    let windowEvent = args[0];
    let windowModel = args[1];
    if (!(windowEvent == null || windowModel == null)) {
      TradingView.thumbEventProc(
        windowEvent,
        windowModel,
        false,
        this._tradingModel,
        this._tradingModel?.ownUserItems ?? null,
        this._tradingModel?.ownUserNftItems ?? null,
        this._tradingModel?.otherUserItems ?? null,
        this._tradingModel?.otherUserNftItems ?? null,
        this._itemPopupCtrl,
        this._localization,
        this._soundManager?.musicController ?? null,
        this._waitingSongInfo,
      );
    }
  }, "othersThumbEventProc");
  get silverFeeContainer() {
    return this._windowFull?.findChildByName("silver_container");
  }
  get yourSilver() {
    return this.silverFeeContainer?.findChildByName("your_silver");
  }
  get otherSilver() {
    return this.silverFeeContainer?.findChildByName("other_silver");
  }
  get silverProgress() {
    return this.silverFeeContainer?.findChildByName("silver_progress_html");
  }
  get feeMinusButton() {
    return this.silverFeeContainer?.findChildByName("silver_minus_button");
  }
  get feePlusButton() {
    return this.silverFeeContainer?.findChildByName("silver_plus_button");
  }
  get silverFeeInfoText() {
    return this.silverFeeContainer?.findChildByName("silver_fee_info_text");
  }
};
