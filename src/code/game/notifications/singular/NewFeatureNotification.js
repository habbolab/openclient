var NewFeatureNotification = class NewFeatureNotification {
  constructor(e, t, r, a, s, o) {
    this._assets = e;
    this._windowManager = t;
    this._toolbar = r;
    this._localizations = a;
    this._notifications = s;
    this._key = o;
    if (!(this._assets == null || this._windowManager == null)) {
      this._featureType =
        this.getString(`notifications.new_feature.type.${this._key}`) || NewFeatureNotification.FEATURE_TYPE_NORMAL;
      this._expiryTimeString = this.getString(`notifications.new_feature.expiry.${this._key}`);
      this._countDownToTimeString = this.getString(`notifications.new_feature.count_down_to.${this._key}`);
      this._waitingForExpirySeconds = this._expiryTimeString.length > 0;
      this._waitingForCountdownSeconds =
        this._featureType === NewFeatureNotification.FEATURE_TYPE_COUNTDOWN && this._countDownToTimeString.length > 0;
      if (this._waitingForExpirySeconds || this._waitingForCountdownSeconds) {
        this._secondsUntilMessageEvent = new SecondsUntilMessageEvent(this.onTime);
        this._notifications?.communication?.addHabboConnectionMessageEvent(this._secondsUntilMessageEvent);
        if (this._waitingForExpirySeconds) {
          this._notifications?.communication?.connection.send(
            new GetSecondsUntilMessageComposer(this._expiryTimeString),
          );
        }
        if (this._waitingForCountdownSeconds) {
          this._notifications?.communication?.connection.send(
            new GetSecondsUntilMessageComposer(this._countDownToTimeString),
          );
        }
      } else {
        this._initialized = true;
        this.init();
      }
    }
  }
  static {
    __name(this, "NewFeatureNotification");
  }
  static FEATURE_TYPE_NORMAL = "normal";
  static FEATURE_TYPE_PROMO = "promo";
  static FEATURE_TYPE_COUNTDOWN = "countdown";
  static AUTO_OPEN_CONDITION_NOT_CLAIMED = "not_claimed";
  static AUTO_OPEN_DELAY_MS = 5e3;
  static BG_COLOR_NORMAL = "#686661";
  static LINK_COLOR_NORMAL = 16777215;
  static LINK_COLOR_HIGHLIGHT = 12247545;
  _window = null;
  _linkText = null;
  _initialized = false;
  _secondsUntilMessageEvent = null;
  _featureType = NewFeatureNotification.FEATURE_TYPE_NORMAL;
  _disposed = false;
  _expiryTimeString = "";
  _countDownToTimeString = "";
  _waitingForExpirySeconds = false;
  _waitingForCountdownSeconds = false;
  _countdownSecondsLeft = 0;
  _autoOpenClaimId = null;
  _autoOpenPending = false;
  _autoOpenTimer = null;
  _autoOpenMessageEvents = null;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this.stopAutoOpen();
      if (this._secondsUntilMessageEvent != null) {
        this._notifications?.communication?.removeHabboConnectionMessageEvent(this._secondsUntilMessageEvent);
        this._secondsUntilMessageEvent = null;
      }
      if (this._toolbar != null && this._initialized) {
        this._toolbar.extensionView?.detachExtension(`${ToolbarDisplayExtensionIds.NEW_FEATURE}_${this._key}`);
      }
      this._window?.dispose();
      this._window = null;
      this._windowManager = null;
      this._assets = null;
      this._linkText = null;
      this._toolbar = null;
      this._notifications = null;
      this._disposed = true;
    }
  }
  onTime = __name((e) => {
    if (this._disposed) return;
    let { timeStr: t, secondsUntil: r } = e.getParser();
    if (
      this._waitingForExpirySeconds &&
      t === this._expiryTimeString &&
      ((this._waitingForExpirySeconds = false), r <= 0)
    ) {
      this.dispose();
      return;
    }
    if (this._waitingForCountdownSeconds && t === this._countDownToTimeString) {
      this._waitingForCountdownSeconds = false;
      this._countdownSecondsLeft = Math.max(0, r);
    }
    this.tryInitialize();
  }, "onTime");
  tryInitialize() {
    if (!(this._initialized || this._waitingForExpirySeconds || this._waitingForCountdownSeconds)) {
      this._initialized = true;
      if (this._secondsUntilMessageEvent != null) {
        this._notifications?.communication?.removeHabboConnectionMessageEvent(this._secondsUntilMessageEvent);
        this._secondsUntilMessageEvent = null;
      }
      this.init();
    }
  }
  init() {
    let e =
      this._featureType === NewFeatureNotification.FEATURE_TYPE_NORMAL
        ? "new_feature_notification_xml"
        : `new_feature_notification_${this._featureType}_xml`;
    let t = this._assets?.getAssetByName(e);
    if (t == null || ((this._window = this._windowManager?.buildFromXML(t.content)), this._window == null)) return;
    this._window.procedure = this.eventHandler;
    this._toolbar?.extensionView?.attachExtension(
      `${ToolbarDisplayExtensionIds.NEW_FEATURE}_${this._key}`,
      this._window,
    );
    let r = null;
    if (this._featureType === NewFeatureNotification.FEATURE_TYPE_NORMAL) {
      this._linkText = this._window.findChildByName("cancel_link");
      r = this._window.findChildByName("cancel_link_region");
    } else {
      if (
        this._featureType === NewFeatureNotification.FEATURE_TYPE_PROMO ||
        this._featureType === NewFeatureNotification.FEATURE_TYPE_COUNTDOWN
      ) {
        this._linkText = this._window.findChildByName("desc");
        r = this._window;
      }
    }
    if (r != null) {
      r.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      r.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    }
    if (this._featureType === NewFeatureNotification.FEATURE_TYPE_COUNTDOWN) {
      let a = this._window.findChildByName("cancel_link_region");
      if (a != null && !a.visible) {
        a.visible = true;
      }
    }
    this.initLayout();
    this.initializeAutoOpen();
  }
  initializeAutoOpen() {
    let e = this.getString("notifications.new_feature.auto_open_condition." + this._key);
    if (e == null || e.length === 0) return;
    let t = e.split(":");
    if (!(t.length !== 2 || t[0] !== NewFeatureNotification.AUTO_OPEN_CONDITION_NOT_CLAIMED || t[1].length === 0)) {
      this._autoOpenClaimId = t[1];
      this._autoOpenTimer = new Timer(NewFeatureNotification.AUTO_OPEN_DELAY_MS, 1);
      this._autoOpenTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onAutoOpenTimerComplete);
      this._autoOpenMessageEvents = [
        new HasClaimedProductResponseMessageEvent((r) => this.onHasClaimedProductResponse(r)),
        new ClaimProductResultMessageEvent((r) => this.onClaimProductResult(r)),
      ];
      for (let r of this._autoOpenMessageEvents) this._notifications.communication.addHabboConnectionMessageEvent(r);
      this._toolbar.events.addEventListener(HabboToolbarEvent.RESIZED, this.onToolbarStateChanged);
      this._notifications.communication.connection.send(new HasClaimedProductMessageComposer(this._autoOpenClaimId));
    }
  }
  onHasClaimedProductResponse(e) {
    let t = e.getParser();
    if (t.claimId === this._autoOpenClaimId) {
      if (t.hasClaimed) {
        this.stopAutoOpen();
        return;
      }
      this._autoOpenPending = true;
      this.onToolbarStateChanged();
    }
  }
  onClaimProductResult(e) {
    let t = e.getParser();
    if (t.claimId === this._autoOpenClaimId && (t.result === 0 || t.result === 1)) {
      this.stopAutoOpen();
    }
  }
  onToolbarStateChanged = __name((e = null) => {
    if (this._autoOpenPending && this._toolbar.getToolbarState() === HabboToolbarEnum.TOOLBAR_STATE_HOTEL_VIEW) {
      if (!this._autoOpenTimer.running) {
        this._autoOpenTimer.start();
      }
    } else {
      this._autoOpenTimer.reset();
    }
  }, "onToolbarStateChanged");
  onAutoOpenTimerComplete = __name((e) => {
    if (this._autoOpenPending && this._toolbar.getToolbarState() === HabboToolbarEnum.TOOLBAR_STATE_HOTEL_VIEW) {
      this.openConfiguredLink();
    }
  }, "onAutoOpenTimerComplete");
  stopAutoOpen() {
    if (this._autoOpenTimer !== null) {
      this._autoOpenTimer.stop();
      this._autoOpenTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onAutoOpenTimerComplete);
      this._autoOpenTimer = null;
      this._toolbar.events.removeEventListener(HabboToolbarEvent.RESIZED, this.onToolbarStateChanged);
      for (let e of this._autoOpenMessageEvents)
        this._notifications.communication.removeHabboConnectionMessageEvent(e);
      this._autoOpenMessageEvents = null;
      this._autoOpenClaimId = null;
      this._autoOpenPending = false;
    }
  }
  initLayout() {
    let e = this.getString(`notifications.new_feature.image.${this._key}`);
    let t = this.getString(`notifications.new_feature.color.${this._key}`);
    if (t.length === 0) {
      t = NewFeatureNotification.BG_COLOR_NORMAL;
    }
    let r = this._window?.findChildByName("desc");
    if (r != null) {
      r.text = this._localizations?.getLocalization(`notifications.new_feature.${this._key}.desc`) ?? "";
    }
    let a = this._window?.findChildByName("static_bitmap");
    if (a != null) {
      a.assetUri = e;
    }
    let s = ColorConverter.hexToUint(t);
    let o = this._window?.findChildByName("border") ?? this._window;
    if (o != null) {
      o.color = s;
    }
    let d = ColorConverter.rgbToHSL(s);
    let c = this._window?.findChildByName("open_button");
    if (c != null) {
      let f = (255 - Math.trunc((255 - Number(d & 255)) / 2)) | (Number(d) & 16776960);
      c.color = ColorConverter.hslToRGB(f);
    }
    if (this._featureType === NewFeatureNotification.FEATURE_TYPE_COUNTDOWN) {
      let f = this._window?.findChildByName("countdown_widget");
      if (f != null) {
        let l = f.widget;
        l.seconds = this._countdownSecondsLeft;
        l.running = true;
      }
    }
  }
  eventHandler = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "open_button":
        case "main_region": {
          this.openConfiguredLink();
          break;
        }
        case "cancel_link_region":
        case "cancel_link":
          this.dispose();
          break;
      }
  }, "eventHandler");
  openConfiguredLink() {
    this.stopAutoOpen();
    let e = this._window.findChildByName("cancel_link_region");
    if (e != null && !e.visible) {
      e.visible = true;
    }
    let t = this.getString(`notifications.new_feature.internal_link.${this._key}`);
    if (t !== "") {
      this._toolbar?.context.createLinkEvent(t);
      return;
    }
    let r = this.getString(`notifications.new_feature.external_link.${this._key}`);
    if (r !== "") {
      HabboWebTools.openWebPage(r, HabboWebTools.WINDOW_HABBO_MAIN);
    }
  }
  onMouseOver = __name((e) => {
    if (this._linkText != null) {
      this._linkText.textColor = NewFeatureNotification.LINK_COLOR_HIGHLIGHT;
    }
  }, "onMouseOver");
  onMouseOut = __name((e) => {
    if (this._linkText != null) {
      this._linkText.textColor = NewFeatureNotification.LINK_COLOR_NORMAL;
    }
  }, "onMouseOut");
  getString(e) {
    return this._toolbar?.getProperty(e) ?? "";
  }
};
