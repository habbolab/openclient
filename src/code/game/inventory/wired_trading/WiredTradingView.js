var WiredTradingView = class {
  constructor(model, windowManager, assetLibraryCollection, roomEngine, localization, soundManager) {
    this._model = model;
    this._windowManager = windowManager;
    this._roomEngine = roomEngine;
    this._localization = localization;
    this._soundManager = soundManager;
    let assetByName = assetLibraryCollection?.getAssetByName("item_popup_xml");
    let c = assetByName?.content != null ? this._windowManager?.buildFromXML(assetByName.content) : null;
    if (c != null) {
      c.visible = false;
      this._itemPopupCtrl = new ItemPopupCtrl(
        c,
        assetLibraryCollection,
        this._windowManager,
        this._model?.inventory ?? null,
      );
    }
    this.createWindow(assetLibraryCollection);
  }
  static {
    __name(this, "WiredTradingView");
  }
  _disposed = false;
  _itemPopupCtrl = null;
  _timer = null;
  _secondsLeftTimer = null;
  _window = null;
  get disposed() {
    return this._disposed;
  }
  getWindowContainer() {
    return this._window;
  }
  updateAllUI() {
    this.updateUI();
    this.updateItemList(false);
    this.updateItemList(true);
    this.updateStateUI();
    this.updateOfferInfoUI();
  }
  updateUI() {
    if (this.acceptButton != null) {
      InventoryUtil.disableButton(this.acceptButton, !(this._model?.canAccept ?? false));
    }
    let e = this._model?.isPayment() ?? false;
    if (this.tradeTypeSplitter != null) {
      this.tradeTypeSplitter.assetUri = e
        ? "inventory_trading_trading_arrow_icon"
        : "inventory_trading_trading_split_icon";
    }
    if (e && this.paymentLayoutImage != null) {
      this.paymentLayoutImage.assetUri = `wired_chests_images_${this._model?.paymentLayoutType ?? ""}_payments`;
    }
    if (this.wiredOfferings != null) {
      this.wiredOfferings.visible = !e;
    }
    if (this.wiredPaymentPlaceholder != null) {
      this.wiredPaymentPlaceholder.visible = e;
    }
  }
  tradeStateUpdated() {
    this.updateStateUI();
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
  }
  startSecondsLeftTimer() {
    if (this._secondsLeftTimer == null) {
      this._secondsLeftTimer = new Timer(1e3);
      this._secondsLeftTimer.addEventListener(TimerEvent.TIMER, this.onSecondsLeftTimer);
    }
    this._secondsLeftTimer.reset();
    this._secondsLeftTimer.start();
    this.updateSecondsLeftUI();
  }
  stopSecondsLeftTimer() {
    this._secondsLeftTimer?.stop();
  }
  updateItemList(e) {
    let t = e ? (this._model?.ownUserItems ?? null) : (this._model?.wiredItems ?? null);
    let r = e ? this.yourItemGrid : this.wiredItemGrid;
    if (!(r == null || t == null)) {
      TradingView.updateItemsGrid(r, t);
      this.updateOfferInfoUI();
    }
  }
  alertTradeCancelled(e) {
    if (e === WiredTradingModel.CANCEL_REASON_NONE) return;
    let localization =
      this._localization?.getLocalization("wired_transactions.notification.fail.popup.title") ??
      "wired_transactions.notification.fail.popup.title";
    let localizationWithParams =
      this._localization?.getLocalizationWithParams(
        "wired_transactions.notification.fail",
        "",
        "reason",
        this._localization?.getLocalization(`wired_transactions.notification.fail.${e}`) ?? "",
      ) ?? "wired_transactions.notification.fail";
    this._windowManager?.alert(localization, localizationWithParams, 0, null);
  }
  dispose() {
    if (!this._disposed) {
      if (this._timer != null) {
        this._timer.removeEventListener(TimerEvent.TIMER, this.timerEventHandler);
        this._timer.stop();
        this._timer = null;
      }
      if (this._secondsLeftTimer != null) {
        this._secondsLeftTimer.removeEventListener(TimerEvent.TIMER, this.onSecondsLeftTimer);
        this._secondsLeftTimer.stop();
        this._secondsLeftTimer = null;
      }
      this._window?.dispose();
      this._window = null;
      this._itemPopupCtrl?.dispose();
      this._itemPopupCtrl = null;
      this._model = null;
      this._windowManager = null;
      this._localization = null;
      this._roomEngine = null;
      this._soundManager = null;
      this._disposed = true;
    }
  }
  createWindow(e) {
    let content = e?.getAssetByName("inventory_trading_wired_xml")?.content;
    let r = content != null ? this._windowManager?.buildFromXML(content) : null;
    if (r != null) {
      this.setGridThumbProcedure(r.findChildByTag("OWN_USER_GRID"), this.ownThumbEventProc);
      this.setGridThumbProcedure(r.findChildByTag("OTHER_USER_GRID"), this.othersThumbEventProc);
      this._window = r;
      this.acceptButton?.addEventListener(WindowMouseEvent.CLICK, this.onAcceptClick);
      this.cancelButton?.addEventListener(WindowMouseEvent.CLICK, this.onCancelClick);
      if (this.secondsLeftText != null) {
        this.secondsLeftText.visible = false;
      }
    }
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
  onCancelClick = __name(() => {
    this._model?.requestCancelTrading();
  }, "onCancelClick");
  onAcceptClick = __name(() => {
    if (this._model != null) {
      if (this._model.state === WiredTradingModel.STATE_ADDING_ITEMS) {
        if (this._model.requestAccept()) {
          this.startConfirmCountdown();
        }
      } else {
        if (this._model.state === WiredTradingModel.STATE_CONFIRMING) {
          this._model.requestConfirm();
        }
      }
    }
  }, "onAcceptClick");
  updateStateUI() {
    let e = (this._model?.tradeTypeLocalization ?? "").toLowerCase();
    if (this.lockIcon != null) {
      this.lockIcon.assetUri =
        this._model?.state === WiredTradingModel.STATE_ADDING_ITEMS ||
        this._model?.state === WiredTradingModel.STATE_READY
          ? "inventory_trading_trading_unlocked_icon"
          : "inventory_trading_trading_locked_icon";
    }
    if (this._model?.state === WiredTradingModel.STATE_ADDING_ITEMS) {
      if (this.infoText != null) {
        this.infoText.text =
          this._localization?.getLocalizationWithParams("inventory.wired_trading.note.add_items", "", "type", e) ?? "";
      }
      if (this.acceptButton != null) {
        this.acceptButton.caption =
          this._localization?.getLocalization("inventory.trading.accept") ?? "${inventory.trading.accept}";
      }
    } else {
      if (this._model?.state === WiredTradingModel.STATE_COUNTDOWN) {
        if (this.infoText != null) {
          this.infoText.text = this._localization?.getLocalization("inventory.wired_trading.note.countdown") ?? "";
        }
        if (this.acceptButton != null) {
          this.acceptButton.caption = "${inventory.trading.countdown}";
          this.acceptButton.disable();
        }
      } else {
        if (
          this._model?.state === WiredTradingModel.STATE_CONFIRMING ||
          this._model?.state === WiredTradingModel.STATE_CONFIRMED
        ) {
          if (this.infoText != null) {
            this.infoText.text =
              this._localization?.getLocalizationWithParams("inventory.wired_trading.note.verify", "", "type", e) ?? "";
          }
          if (this.acceptButton != null) {
            this.acceptButton.caption =
              this._localization?.getLocalization("inventory.trading.confirm") ?? "${inventory.trading.confirm}";
            if (this._model.state === WiredTradingModel.STATE_CONFIRMED) {
              this.acceptButton.disable();
            } else {
              this.acceptButton.enable();
            }
          }
        }
      }
    }
  }
  updateSecondsLeftUI() {
    let secondsLeft = this._model?.secondsLeft ?? -1;
    if (this.secondsLeftText != null)
      if (secondsLeft >= 0 && secondsLeft < 120) {
        let t = Math.trunc(secondsLeft / 60);
        let r = secondsLeft - t * 60;
        this.secondsLeftText.visible = true;
        this.secondsLeftText.text =
          this._localization?.getLocalizationWithParams(
            "inventory.wired_trading.seconds_left",
            "",
            "seconds",
            r < 10 ? `0${r}` : String(r),
            "minutes",
            String(t),
          ) ?? "";
      } else this.secondsLeftText.visible = false;
  }
  timerEventHandler = __name(() => {
    if (this._timer != null) {
      this._windowManager?.registerLocalizationParameter(
        "inventory.trading.countdown",
        "counter",
        String(3 - this._timer.currentCount),
      );
      if (this._timer.currentCount === 3) {
        this._model?.confirmCountdownReady();
        this._timer.reset();
        this.acceptButton?.enable();
      }
    }
  }, "timerEventHandler");
  onSecondsLeftTimer = __name(() => {
    this.updateSecondsLeftUI();
    if ((this._model?.secondsLeft ?? 0) <= 0) {
      this.stopSecondsLeftTimer();
    }
  }, "onSecondsLeftTimer");
  updateOfferInfoUI() {
    if (this.yourItemCountText != null) {
      this.yourItemCountText.text =
        this._localization?.getLocalizationWithParams(
          "inventory.trading.info.itemcount",
          "",
          "value",
          String(this._model?.ownUserNumItems ?? 0),
        ) ?? "";
    }
    if (this.wiredItemCountText != null) {
      this.wiredItemCountText.text =
        this._localization?.getLocalizationWithParams(
          "inventory.trading.info.itemcount",
          "",
          "value",
          String(this._model?.wiredNumItems ?? 0),
        ) ?? "";
    }
    if (this.yourCreditCountText != null) {
      this.yourCreditCountText.text =
        this._localization?.getLocalizationWithParams(
          "inventory.trading.info.creditvalue",
          "",
          "value",
          String(this._model?.ownUserNumCredits ?? 0),
        ) ?? "";
    }
    if (this.wiredCreditCountText != null) {
      this.wiredCreditCountText.text =
        this._localization?.getLocalizationWithParams(
          "inventory.trading.info.creditvalue",
          "",
          "value",
          String(this._model?.wiredNumCredits ?? 0),
        ) ?? "";
    }
  }
  ownThumbEventProc = __name((...e) => {
    let t = e[0];
    let r = e[1];
    if (!(t == null || r == null)) {
      TradingView.thumbEventProc(
        t,
        r,
        true,
        this._model,
        this._model?.ownUserItems ?? null,
        null,
        this._model?.wiredItems ?? null,
        null,
        this._itemPopupCtrl,
        this._localization,
        null,
        null,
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
        this._model,
        this._model?.ownUserItems ?? null,
        null,
        this._model?.wiredItems ?? null,
        null,
        this._itemPopupCtrl,
        this._localization,
        null,
        null,
      );
    }
  }, "othersThumbEventProc");
  get infoText() {
    return this._window?.findChildByName("info_text");
  }
  get tradeTypeSplitter() {
    return this._window?.findChildByName("trade_type_splitter");
  }
  get lockIcon() {
    return this._window?.findChildByName("lock_0");
  }
  get acceptButton() {
    return this._window?.findChildByName("button_accept");
  }
  get cancelButton() {
    return this._window?.findChildByName("button_cancel");
  }
  get requirementsButton() {
    return this._window?.findChildByName("requirements_button");
  }
  get yourItemGrid() {
    return this._window?.findChildByName("item_grid_0");
  }
  get yourItemCountText() {
    return this._window?.findChildByName("content_text_1_a");
  }
  get yourCreditCountText() {
    return this._window?.findChildByName("content_text_1_b");
  }
  get wiredOfferings() {
    return this._window?.findChildByName("offers_1");
  }
  get wiredPaymentPlaceholder() {
    return this._window?.findChildByName("offers_1_payment_placeholder");
  }
  get paymentLayoutImage() {
    return this._window?.findChildByName("payment_layout_image");
  }
  get wiredItemGrid() {
    return this._window?.findChildByName("item_grid_1");
  }
  get wiredItemCountText() {
    return this._window?.findChildByName("content_text_2_a");
  }
  get wiredCreditCountText() {
    return this._window?.findChildByName("content_text_2_b");
  }
  get secondsLeftText() {
    return this._window?.findChildByName("seconds_left_text");
  }
};
