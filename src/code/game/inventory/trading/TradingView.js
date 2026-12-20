var TradingView = class TradingView {
  constructor(tradingModel, windowManager, assetSource, roomEngine, localization, soundManager) {
    this._tradingModel = tradingModel;
    this._windowManager = windowManager;
    this._assetSource = assetSource;
    this._roomEngine = roomEngine;
    this._localization = localization;
    this._soundManager = soundManager;
    let assetByName = this._assetSource?.getAssetByName("item_popup_xml");
    let c = assetByName?.content != null ? this._windowManager?.buildFromXML(assetByName.content) : null;
    if (c != null) {
      c.visible = false;
      this._itemPopupCtrl = new ItemPopupCtrl(
        c,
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
  setup(e, t, r, a) {
    this.setMinimized(false);
    this.hideOwnUserNotification();
    this.hideOtherUserNotification();
    if (!t && !a) {
      this.showInfoMessage("${inventory.trading.warning.both_accounts_disabled}");
      this.showOwnUserNotification("");
      this.showOtherUserNotification("");
    } else {
      if (!t) {
        this.showOwnUserNotification("${inventory.trading.warning.own_account_disabled}");
      }
      if (!a) {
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
  updateItemList(e) {
    if (this._windowFull == null || this._tradingModel == null) return;
    let t = e === this._tradingModel.otherUserId;
    let r = t ? this._tradingModel.otherUserItems : this._tradingModel.ownUserItems;
    let a = t ? this._tradingModel.otherUserNftItems : this._tradingModel.ownUserNftItems;
    let s = t ? this.getOtherUsersItemGrid() : this.getOwnUsersItemGrid();
    if (s != null) {
      TradingView.updateItemsGrid(s, r, a);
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
    let childByTag = this._windowFull.findChildByTag("OTHER_USER_NAME");
    if (childByTag != null) {
      childByTag.text = this._tradingModel.otherUserName;
    }
    let childByTag2 = this._windowFull.findChildByTag("OWN_USER_LOCK");
    if (childByTag2 != null) {
      childByTag2.assetUri = this._tradingModel.ownUserAccepts
        ? "inventory_trading_trading_locked_icon"
        : "inventory_trading_trading_unlocked_icon";
    }
    let childByTag3 = this._windowFull.findChildByTag("OTHER_USER_LOCK");
    if (childByTag3 != null) {
      childByTag3.assetUri = this._tradingModel.otherUserAccepts
        ? "inventory_trading_trading_locked_icon"
        : "inventory_trading_trading_unlocked_icon";
    }
  }
  updateActionState() {
    if (this._windowFull == null || this._tradingModel == null) return;
    let childByName = this._windowFull.findChildByName("button_accept");
    let childByName2 = this._windowFull.findChildByName("button_cancel");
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
          childByName,
          (this._tradingModel.otherHasAnyOffer || this._tradingModel.ownHasAnyOffer) &&
            this._tradingModel.tradeFeeReached(),
        );
        if (childByName != null) {
          childByName.caption = "${inventory.trading.accept}";
        }
        break;
      case TradingModel.TRADING_STATE_RUNNING:
        this.setWindowEnabled(
          childByName,
          (this._tradingModel.otherHasAnyOffer || this._tradingModel.ownHasAnyOffer) &&
            this._tradingModel.tradeFeeReached(),
        );
        if (childByName != null) {
          childByName.caption = this._tradingModel.ownUserAccepts
            ? "${inventory.trading.modify}"
            : "${inventory.trading.accept}";
        }
        this.showInfoMessage("${inventory.trading.info.add}");
        break;
      case TradingModel.TRADING_STATE_COUNTDOWN:
        this.setWindowEnabled(childByName, false);
        if (childByName != null) {
          childByName.caption = "${inventory.trading.countdown}";
        }
        this.showInfoMessage("${inventory.trading.info.confirm}");
        break;
      case TradingModel.TRADING_STATE_CONFIRMING:
        this.setWindowEnabled(childByName, true);
        if (childByName != null) {
          childByName.caption = "${inventory.trading.confirm}";
        }
        this.showInfoMessage("${inventory.trading.info.confirm}");
        break;
      case TradingModel.TRADING_STATE_CONFIRMED:
        this.setWindowEnabled(childByName, false);
        this.showInfoMessage("${inventory.trading.info.waiting}");
        break;
      case TradingModel.TRADING_STATE_COMPLETED:
        this.setWindowEnabled(childByName, false);
        if (childByName != null) {
          childByName.caption = "${inventory.trading.accept}";
        }
        this.showInfoMessage("${inventory.trading.info.confirm}");
        break;
      case TradingModel.TRADING_STATE_CANCELLED:
        break;
      default:
        throw new Error(`Unknown trading progress state: "${this._tradingModel.state}"`);
    }
    InventoryUtil.disableButton(childByName2, this._tradingModel.isConfirmingWeb3Trade());
  }
  showInfoMessage(e) {
    let childByName = this._windowFull?.findChildByName("help_text");
    if (childByName != null) {
      childByName.text = e;
      childByName.visible = true;
    }
  }
  showOwnUserNotification(e) {
    let childByName = this._windowFull?.findChildByName("info_text_0");
    let childByName2 = this._windowFull?.findChildByName("item_grid_0");
    if (childByName != null) {
      childByName.text = e;
      childByName.visible = true;
    }
    if (childByName2 != null) {
      childByName2.visible = false;
    }
  }
  hideOwnUserNotification() {
    let childByName = this._windowFull?.findChildByName("info_text_0");
    let childByName2 = this._windowFull?.findChildByName("item_grid_0");
    if (childByName != null) {
      childByName.visible = false;
    }
    if (childByName2 != null) {
      childByName2.visible = true;
    }
  }
  showOtherUserNotification(e) {
    let childByName = this._windowFull?.findChildByName("info_text_1");
    let childByName2 = this._windowFull?.findChildByName("item_grid_1");
    if (childByName != null) {
      childByName.text = e;
      childByName.visible = true;
    }
    if (childByName2 != null) {
      childByName2.visible = false;
    }
  }
  hideOtherUserNotification() {
    let childByName = this._windowFull?.findChildByName("info_text_1");
    let childByName2 = this._windowFull?.findChildByName("item_grid_1");
    if (childByName != null) {
      childByName.visible = false;
    }
    if (childByName2 != null) {
      childByName2.visible = true;
    }
  }
  alertTradeOpenFailed(tradeOpenFailedEvent) {
    let t = `inventory.trading.openfail.${tradeOpenFailedEvent.getParser().reason}`;
    this._windowManager?.registerLocalizationParameter(
      t,
      "otherusername",
      tradeOpenFailedEvent.getParser().otherUserName,
    );
    this._windowManager?.simpleAlert(
      "${inventory.trading.openfail.title}",
      "${inventory.trading.openfail.caption}",
      `\${${t}}`,
    );
  }
  alertPopup(e) {
    switch (e) {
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
  imageReady(e, bitmapData) {
    if (this._tradingModel == null) return;
    let r = false;
    for (let a of this._tradingModel.ownUserItems.getValues())
      if (a.iconCallbackId === e) {
        a.iconImage = bitmapData;
        r = true;
      }
    if (r) {
      this.updateItemList(this._tradingModel.ownUserId);
    }
    r = false;
    for (let a of this._tradingModel.otherUserItems.getValues())
      if (a.iconCallbackId === e) {
        a.iconImage = bitmapData;
        r = true;
      }
    if (r) {
      this.updateItemList(this._tradingModel.otherUserId);
    }
  }
  imageFailed(e) {}
  setSelection(selection) {
    this._r4f62556f9ae668();
    if (selection != null) {
      this._selection = selection;
      this._selection.isSelected = true;
    }
  }
  _r4f62556f9ae668() {
    if (this._selection != null) {
      this._selection.isSelected = false;
      this._selection = null;
    }
  }
  static updateItemsGrid(itemGridWindow, t, r = null) {
    let a = 0;
    for (; a < t.length; a++) {
      let withIndex = t.getWithIndex(a);
      let o = itemGridWindow.getGridItemAt(a);
      if (o != null) {
        for (o.id = a; o.numChildren > 0;) o.removeChildAt(0);
        if (withIndex?.window != null) {
          let d = TradingView.fixItemWindow(withIndex.window);
          o.addChild(d);
          d.id = a;
          withIndex.removeIntervalProcedure();
        }
      }
    }
    if (r != null) {
      let s = a;
      for (; a < s + r.length; a++) {
        let withIndex = r.getWithIndex(a - s);
        let d = itemGridWindow.getGridItemAt(a);
        if (d != null) {
          for (d.id = a; d.numChildren > 0;) d.removeChildAt(0);
          if (withIndex?.window != null) {
            let c = TradingView.fixItemWindow(withIndex.window);
            d.addChild(c);
            c.id = a;
            withIndex.removeIntervalProcedure();
          }
        }
      }
    }
    for (; a < itemGridWindow.numGridItems; a++) {
      let s = itemGridWindow.getGridItemAt(a);
      if (s != null) {
        for (s.id = a; s.numChildren > 0;) s.removeChildAt(0);
        s.invalidate();
      }
    }
  }
  static thumbEventProc(
    windowEvent,
    windowModel,
    r,
    tradingModel,
    s,
    o,
    d,
    c,
    itemPopupCtrl,
    localizationManager,
    soundManagerFlash10,
    _,
  ) {
    if (tradingModel == null || itemPopupCtrl == null) return;
    let u = null;
    let p = null;
    let type = windowEvent?.type;
    if (r && type === WindowMouseEvent.CLICK) {
      tradingModel.requestRemoveItemFromTrading(windowModel.id);
    }
    if (type === WindowMouseEvent.OVER) {
      let v = 0;
      if (r) {
        v = s?.length ?? 0;
        if (windowModel.id >= v && o != null) {
          p = o.getWithIndex(windowModel.id - v);
        } else {
          u = s?.getWithIndex(windowModel.id) ?? null;
        }
      } else {
        v = d?.length ?? 0;
        if (windowModel.id >= v && c != null) {
          p = c.getWithIndex(windowModel.id - v);
        } else {
          u = d?.getWithIndex(windowModel.id) ?? null;
        }
      }
      if (p != null) {
        let renderableItem = p.renderableItem;
        let productName = tradingModel.getInventory().habboCatalog?.collectorHub.getProductName(renderableItem) ?? "";
        itemPopupCtrl.updateContent(windowModel, productName, null, renderableItem);
        itemPopupCtrl.show();
        return;
      }
      if (u == null) return;
      let w = u instanceof CreditTradingItem ? u : null;
      if (w != null && !r) {
        itemPopupCtrl.updateContent(
          windowModel,
          w.getItemTooltipText(),
          w.iconImage,
          null,
          null,
          ItemPopupCtrl.LOCATION_RIGHT,
          false,
        );
        itemPopupCtrl.show();
        return;
      }
      let I = u.peek();
      if (I == null) return;
      let itemImage = tradingModel.getInventory().getItemImage(I);
      let W = I.isWallItem ? `\${wallItem.name.${I.type}}` : `\${roomItem.name.${I.type}}`;
      if (I.category === FurniCategory.POSTER) {
        W = `\${poster_${I.stuffData.getLegacyString()}_name}`;
      }
      if (I.category === FurniCategory.ECOTRON_BOX) {
        let date = new Date(I.creationYear, I.creationMonth - 1, I.creationDay);
        W = `${localizationManager?.getLocalization(`roomItem.name.${I.type}`) ?? W} ${date.toLocaleDateString()}`;
      }
      if (I.category === FurniCategory.TRAX_SONG && soundManagerFlash10 != null) {
        W = TradingView.getTraxSongFurniName(
          localizationManager,
          soundManagerFlash10,
          u,
          W,
          _,
          true,
          windowModel.id,
          r,
        );
      }
      itemPopupCtrl.updateContent(
        windowModel,
        W,
        itemImage,
        null,
        u.peek()?.stuffData ?? null,
        ItemPopupCtrl.LOCATION_RIGHT,
        TradingView.isExternalImageType(tradingModel.getInventory(), I),
      );
      itemPopupCtrl.show();
    } else if (type === WindowMouseEvent.OUT) {
      itemPopupCtrl.hideDelayed();
    }
  }
  static isExternalImageType(e, t) {
    return !!e.getFurnitureData(t.type, ProductTypeEnum.PRODUCT_TYPE_ITEM)?.isExternalImageType;
  }
  static getTraxSongFurniName(localizationManager, soundManagerFlash10, r, groupItem, s, o, d = -1, c = false) {
    let f = r.peek();
    if (f == null) return groupItem;
    let songInfo = soundManagerFlash10.getSongInfo(f.extra);
    return songInfo != null
      ? (localizationManager?.registerParameter("songdisc.info", "name", songInfo.name),
        localizationManager?.registerParameter("songdisc.info", "author", songInfo.creator),
        localizationManager?.getLocalization("songdisc.info") ?? groupItem)
      : (o &&
          s != null &&
          ((s[0] = d), (s[1] = r), (s[2] = c), soundManagerFlash10.requestSongInfoWithoutSamples(f.extra)),
        groupItem);
  }
  onTradingAlert = __name((...e) => {
    e[0]?.dispose();
  }, "onTradingAlert");
  showHighlightInfo(e) {
    if (this._windowFull == null) return;
    let childByName = this._windowFull.findChildByName("info_border_highlighted");
    let childByName2 = this._windowFull.findChildByName("info_text_highlighted");
    if (childByName != null) {
      childByName.visible = e != null;
    }
    if (childByName2 != null) {
      childByName2.visible = e != null;
      if (e != null) {
        childByName2.text = e;
      }
    }
    this.resizeWindow();
  }
  showSilverFeeInfo(e, t, r) {
    let silverFeeContainer = this.silverFeeContainer;
    if (silverFeeContainer == null || this._tradingModel == null) return;
    silverFeeContainer.visible = this._tradingModel.isWeb3Trade();
    if (this.yourSilver != null) {
      this.yourSilver.text = String(t);
    }
    if (this.otherSilver != null) {
      this.otherSilver.text = String(r);
    }
    let s = t + r;
    let o = e <= s ? "000000" : "AC232A";
    if (this.silverProgress != null) {
      this.silverProgress.htmlText = `<font color="#${o}">${s}</font>/${e}`;
    }
    let d =
      this._tradingModel.state === TradingModel.TRADING_STATE_READY ||
      this._tradingModel.state === TradingModel.TRADING_STATE_RUNNING;
    if (this.feeMinusButton != null) {
      InventoryUtil.disableButton(this.feeMinusButton, t <= 0 || !d);
    }
    if (this.feePlusButton != null) {
      let activityPointsForType =
        this._tradingModel
          .getInventory()
          .habboCatalog?.getPurse()
          ?.getActivityPointsForType(ActivityPointTypeEnum.SILVER) ?? 0;
      InventoryUtil.disableButton(this.feePlusButton, t + r >= e || t >= activityPointsForType || !d);
    }
    if (this._tradingModel.isWeb3Trade() && this.silverFeeInfoText != null) {
      let c = e <= 0 ? "inventory.trading.note_silver_fee_free_temporarily" : "inventory.trading.note_silver_fee";
      this.silverFeeInfoText.text = this._localization?.getLocalization(c) ?? c;
    }
    this.resizeWindow();
  }
  resizeWindow(e = true) {
    if (this._windowFull != null) {
      InventoryUtil.moveAllChildrenToColumn(this._windowFull, TradingView.TRADE_UI_SPACING, !e);
      this._windowFull.height = InventoryUtil.getLowestPoint(this._windowFull);
      this._tradingModel?.getInventory().view?.resizeToFitContents();
    }
  }
  showOwnOfferInfo(e, t) {
    this.showOfferInfo("content_text_1_a", e, "content_text_1_b", t);
  }
  showOtherOfferInfo(e, t) {
    this.showOfferInfo("content_text_2_a", e, "content_text_2_b", t);
  }
  showOfferInfo(e, t, r, a) {
    if (
      !(this._tradingModel?.getInventory().getBoolean("trading.warning.enabled") ?? false) ||
      this._windowFull == null
    )
      return;
    let childByName = this._windowFull.findChildByName(e);
    if (childByName != null) {
      this._localization?.registerParameter("inventory.trading.info.itemcount", "value", String(t));
      childByName.text =
        this._localization?.getLocalization("inventory.trading.info.itemcount") ?? "inventory.trading.info.itemcount";
    }
    let childByName2 = this._windowFull.findChildByName(r);
    if (childByName2 != null) {
      this._localization?.registerParameter("inventory.trading.info.creditvalue", "value", String(a));
      childByName2.text =
        this._localization?.getLocalization("inventory.trading.info.creditvalue") ??
        "inventory.trading.info.creditvalue";
    }
  }
  setWindowEnabled(e, t) {
    if (e != null) {
      if (t) {
        e.enable();
      } else {
        e.disable();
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
  onSongInfoReceivedEvent = __name((...e) => {
    let t = e[0];
    if (t == null || this._waitingSongInfo == null || this._tradingModel == null) return;
    let [waitingSongInfo, waitingSongInfo2, waitingSongInfo3] = this._waitingSongInfo;
    this._waitingSongInfo = [-1, null, false];
    if (waitingSongInfo2 == null) return;
    let o = waitingSongInfo2.peek();
    if (o == null) return;
    if (o.extra !== t.id) {
      this._waitingSongInfo = [waitingSongInfo, waitingSongInfo2, waitingSongInfo3];
      return;
    }
    if (
      (waitingSongInfo3 ? this._tradingModel.ownUserItems : this._tradingModel.otherUserItems).getWithIndex(
        waitingSongInfo,
      ) !== waitingSongInfo2
    )
      return;
    let traxSongFurniName = TradingView.getTraxSongFurniName(
      this._localization,
      this._soundManager?.musicController,
      waitingSongInfo2,
      "",
      this._waitingSongInfo,
      false,
    );
    let itemImage = this._tradingModel.getInventory().getItemImage(o);
    let l = waitingSongInfo3
      ? this.getOwnUsersItemGrid()?.getGridItemAt(waitingSongInfo)
      : this.getOtherUsersItemGrid()?.getGridItemAt(waitingSongInfo);
    if (l != null) {
      this._itemPopupCtrl?.updateContent(l, traxSongFurniName, itemImage);
    }
  }, "onSongInfoReceivedEvent");
  static fixItemWindow(e) {
    e.height = 40;
    e.width = 40;
    for (let i = 0; i < e.numChildren; i++) {
      let r = e.getChildAt(i);
      if (r != null) {
        r.rectangle = new FlashRectangle(0, 0, 40, 40);
      }
    }
    return e;
  }
  clearGrid(e) {
    if (e != null)
      for (let i = 0; i < e.numGridItems; i++) {
        let r = e.getGridItemAt(i);
        if (r != null) for (r.id = i; r.numChildren > 0;) r.removeChildAt(0);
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
    let t = content != null ? this._windowManager?.buildFromXML(content) : null;
    return t == null
      ? null
      : (this.setGridThumbProcedure(t.findChildByTag("OWN_USER_GRID"), this.ownThumbEventProc),
        this.setGridThumbProcedure(t.findChildByTag("OTHER_USER_GRID"), this.othersThumbEventProc),
        (t.procedure = this.windowEventProc),
        t);
  }
  createMinimizedWindow() {
    let content = this._assetSource?.getAssetByName("inventory_trading_minimized_xml")?.content;
    let t = content != null ? this._windowManager?.buildFromXML(content) : null;
    if (t != null) {
      t.procedure = this.windowMininizedEventProc;
    }
    return t;
  }
  setGridThumbProcedure(e, t) {
    if (e != null)
      for (let i = 0; i < e.numGridItems; i++) {
        let a = e.getGridItemAt(i);
        if (a != null) {
          a.id = i;
          a.procedure = t;
          a.addEventListener(WindowMouseEvent.OVER, t);
          a.addEventListener(WindowMouseEvent.OUT, t);
        }
      }
  }
  windowMininizedEventProc = __name((...e) => {
    let t = e[0];
    let r = e[1];
    if (!(t == null || r == null) && !(t.type !== WindowMouseEvent.CLICK || this._tradingModel == null))
      switch (r.name) {
        case "button_continue":
          this._tradingModel.requestFurniViewOpen();
          break;
        case "button_cancel":
          this._tradingModel.requestCancelTrading();
          break;
      }
  }, "windowMininizedEventProc");
  windowEventProc = __name((...e) => {
    let t = e[0];
    let r = e[1];
    if (!(t == null || r == null) && !(t.type !== WindowMouseEvent.CLICK || this._tradingModel == null))
      switch (r.name) {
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
              r.disable();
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
  ownThumbEventProc = __name((...e) => {
    let t = e[0];
    let r = e[1];
    if (!(t == null || r == null)) {
      TradingView.thumbEventProc(
        t,
        r,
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
  othersThumbEventProc = __name((...e) => {
    let t = e[0];
    let r = e[1];
    if (!(t == null || r == null)) {
      TradingView.thumbEventProc(
        t,
        r,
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
