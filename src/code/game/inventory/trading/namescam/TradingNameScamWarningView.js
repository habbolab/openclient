var TradingNameScamWarningView = class TradingNameScamWarningView {
  constructor(e, t, r, a) {
    this._controller = e;
    this._windowManager = t;
    this._localization = a;
    let s = r?.getAssetByName("inventory_trading_name_scam_warning_xml")?.content;
    this._window =
      s != null ? this._windowManager?.buildFromXML(s, TradingNameScamWarningView.DESKTOP_WINDOW_LAYER) : null;
    this._window?.enableLookupCache();
    this._closeLockTimer = new Timer(1e3, TradingNameScamWarningView.CLOSE_LOCK_SECONDS);
    this._closeLockTimer.addEventListener(TimerEvent.TIMER, this.onCloseLockTimer);
    this.headerCloseButton?.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this.dismissButton?.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this.openProfileButton?.addEventListener(WindowMouseEvent.CLICK, this.onOpenProfileClicked);
  }
  static {
    __name(this, "TradingNameScamWarningView");
  }
  static DESKTOP_WINDOW_LAYER = 1;
  static CLOSE_LOCK_SECONDS = 6;
  static SECTION_PADDING = 6;
  _window = null;
  _closeLockTimer = null;
  _closeLockSecondsLeft = 0;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  show(e) {
    if (this._disposed || e == null || this._window == null || this._localization == null) return;
    this._window.caption = this._localization.getLocalization("inventory.trading.namescam.title");
    if (this.warningText != null) {
      this.warningText.text = this._localization.getLocalizationWithParams(
        "inventory.trading.namescam.warning",
        "",
        "trader_name",
        e.tradedUserName,
      );
      this.warningText.height = this.warningText.textHeight + TradingNameScamWarningView.SECTION_PADDING;
    }
    if (this.traderLabel != null) {
      this.traderLabel.text = this._localization.getLocalization("inventory.trading.namescam.trader");
    }
    if (this.traderNameText != null) {
      this.traderNameText.text = e.tradedUserName;
    }
    if (this.openProfileButton != null) {
      this.openProfileButton.id = e.tradedUserId;
    }
    let t = this.traderAvatar?.widget;
    if (t != null) {
      t.figure = e.tradedUserFigure;
      t.userId = e.tradedUserId;
    }
    this.updateMatchesSection(
      this.roomMatchesSection,
      this.roomMatchesHeader,
      this.roomMatchesText,
      "inventory.trading.namescam.similar_in_room",
      e.similarInRoom,
    );
    this.updateMatchesSection(
      this.friendMatchesSection,
      this.friendMatchesHeader,
      this.friendMatchesText,
      "inventory.trading.namescam.similar_in_friends",
      e.similarInFriends,
    );
    this.startCloseLockCountdown();
    if (this._window.parent == null) {
      (this._windowManager?.getDesktop(TradingNameScamWarningView.DESKTOP_WINDOW_LAYER) ?? null)?.addChild(
        this._window,
      );
    }
    this._window.center();
    this._window.activate();
  }
  hide() {
    this.stopCloseLockCountdown();
    if (this._windowManager != null && this._window != null && this._window.parent != null) {
      this._windowManager.getDesktop(TradingNameScamWarningView.DESKTOP_WINDOW_LAYER)?.removeChild(this._window);
    }
  }
  dispose() {
    if (!this._disposed) {
      this.headerCloseButton?.removeEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
      this.dismissButton?.removeEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
      this.openProfileButton?.removeEventListener(WindowMouseEvent.CLICK, this.onOpenProfileClicked);
      this._closeLockTimer?.removeEventListener(TimerEvent.TIMER, this.onCloseLockTimer);
      this.hide();
      this._closeLockTimer = null;
      this._window?.dispose();
      this._window = null;
      this._windowManager = null;
      this._localization = null;
      this._controller = null;
      this._disposed = true;
    }
  }
  startCloseLockCountdown() {
    this._closeLockSecondsLeft = TradingNameScamWarningView.CLOSE_LOCK_SECONDS;
    this._closeLockTimer?.reset();
    this._closeLockTimer?.start();
    this.updateCloseLockUI();
  }
  stopCloseLockCountdown() {
    this._closeLockTimer?.stop();
    this._closeLockTimer?.reset();
    this._closeLockSecondsLeft = 0;
    this.updateCloseLockUI();
  }
  onCloseLockTimer = __name((e) => {
    this._closeLockSecondsLeft -= 1;
    if (this._closeLockSecondsLeft <= 0) {
      this.stopCloseLockCountdown();
      return;
    }
    this.updateCloseLockUI();
  }, "onCloseLockTimer");
  updateCloseLockUI() {
    if (this._closeLockSecondsLeft > 0) {
      this.dismissButton?.disable();
      this.headerCloseButton?.disable();
      if (this.closeCountdownText != null) {
        this.closeCountdownText.visible = true;
        this.closeCountdownText.text =
          this._localization?.getLocalizationWithParams(
            "inventory.trading.namescam.close_countdown",
            "",
            "seconds",
            String(this._closeLockSecondsLeft),
          ) ?? "";
      }
    } else {
      this.dismissButton?.enable();
      this.headerCloseButton?.enable();
      if (this.closeCountdownText != null) {
        this.closeCountdownText.text = "";
        this.closeCountdownText.visible = false;
      }
    }
  }
  updateMatchesSection(e, t, r, a, s) {
    if (e == null || r == null) return;
    let o = s != null && s.length > 0;
    e.visible = o;
    if (!o) {
      e.height = 0;
      r.text = "";
      return;
    }
    if (t != null) {
      t.text = this._localization?.getLocalization(a) ?? a;
    }
    r.text = s.join("\r");
    r.height = r.textHeight + TradingNameScamWarningView.SECTION_PADDING;
    e.height = r.y + r.height + TradingNameScamWarningView.SECTION_PADDING;
  }
  onOpenProfileClicked = __name((...e) => {
    let t = e[0];
    if (!(t == null || t.type !== WindowMouseEvent.CLICK)) {
      this._controller?.openProfile(this.openProfileButton?.id ?? 0);
    }
  }, "onOpenProfileClicked");
  onWindowClose = __name((...e) => {
    let t = e[0];
    if (!(t == null || t.type !== WindowMouseEvent.CLICK || this._closeLockSecondsLeft > 0)) {
      this.hide();
    }
  }, "onWindowClose");
  get headerCloseButton() {
    return this._window?.findChildByName("header_button_close") ?? null;
  }
  get warningText() {
    return this._window?.findChildByName("warning_text");
  }
  get traderLabel() {
    return this._window?.findChildByName("trader_label");
  }
  get traderNameText() {
    return this._window?.findChildByName("trader_name_text");
  }
  get traderAvatar() {
    return this._window?.findChildByName("trader_avatar");
  }
  get openProfileButton() {
    return this._window?.findChildByName("open_profile_button");
  }
  get roomMatchesSection() {
    return this._window?.findChildByName("room_matches_section");
  }
  get roomMatchesHeader() {
    return this._window?.findChildByName("room_matches_header");
  }
  get roomMatchesText() {
    return this._window?.findChildByName("room_matches_text");
  }
  get friendMatchesSection() {
    return this._window?.findChildByName("friend_matches_section");
  }
  get friendMatchesHeader() {
    return this._window?.findChildByName("friend_matches_header");
  }
  get friendMatchesText() {
    return this._window?.findChildByName("friend_matches_text");
  }
  get dismissButton() {
    return this._window?.findChildByName("close_button");
  }
  get closeCountdownText() {
    return this._window?.findChildByName("close_countdown_text");
  }
};
