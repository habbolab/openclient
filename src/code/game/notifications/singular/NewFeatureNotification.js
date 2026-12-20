var NewFeatureNotification = class NewFeatureNotification {
  constructor(assets, windowManager, toolbar, localizations, notifications, key) {
    this._assets = assets;
    this._windowManager = windowManager;
    this._toolbar = toolbar;
    this._localizations = localizations;
    this._notifications = notifications;
    this._key = key;
    if (this._assets == null || this._windowManager == null) return;
    let string = this.getString(`notifications.new_feature.internal_link.${this._key}`);
    this._claimId = /^claim_product\/open\/([^/]+)$/.exec(string)?.[1] ?? null;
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
        this._notifications?.communication?.connection.send(new GetSecondsUntilMessageComposer(this._expiryTimeString));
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
  static {
    __name(this, "NewFeatureNotification");
  }
  static FEATURE_TYPE_NORMAL = "normal";
  static FEATURE_TYPE_PROMO = "promo";
  static FEATURE_TYPE_COUNTDOWN = "countdown";
  static AUTO_OPEN_CONDITION_NOT_CLAIMED = "not_claimed";
  static AUTO_OPEN_DELAY_MS = 4;
  static _rcd904ba52f03a8 = 5e3;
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
  _claimId = null;
  _r083ea356eebdad = null;
  _r931c1fce2ca8a2 = false;
  _r81d5f1eee828ae = null;
  _re70cf1a898eb45 = null;
  _rb44a3fb46f7c13 = null;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (this._disposed) return;
    this.stopAutoOpen();
    if (this._r81d5f1eee828ae !== null) {
      clearTimeout(this._r81d5f1eee828ae);
    }
    this._r083ea356eebdad?.dispose();
    this._r083ea356eebdad = null;
    let communication = this._notifications?.communication;
    if (this._re70cf1a898eb45) {
      communication?.removeHabboConnectionMessageEvent(this._re70cf1a898eb45);
    }
    if (this._rb44a3fb46f7c13) {
      communication?.removeHabboConnectionMessageEvent(this._rb44a3fb46f7c13);
    }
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
  onTime = __name((e) => {
    if (this._disposed) return;
    let { timeStr: parser, secondsUntil: parser2 } = e.getParser();
    if (this._waitingForExpirySeconds && parser === this._expiryTimeString) {
      this._waitingForExpirySeconds = false;
      if (parser2 <= 0) {
        this.dispose();
        return;
      }
      if (this._claimId) {
        this._re86b19648ec9b9(Date.now() + parser2 * 1e3);
      }
    }
    if (this._waitingForCountdownSeconds && parser === this._countDownToTimeString) {
      this._waitingForCountdownSeconds = false;
      this._countdownSecondsLeft = Math.max(0, parser2);
    }
    this.tryInitialize();
  }, "onTime");
  _re86b19648ec9b9(e) {
    let t = e - Date.now();
    if (t <= 0) {
      this.dispose();
      return;
    }
    this._r81d5f1eee828ae = setTimeout(() => this._re86b19648ec9b9(e), Math.min(t, 2147483647));
  }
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
    let assetByName = this._assets?.getAssetByName(e);
    if (
      assetByName == null ||
      ((this._window = this._windowManager?.buildFromXML(assetByName.content)), this._window == null)
    )
      return;
    if (this._claimId) {
      this._window.visible = false;
    }
    this._window.procedure = this.eventHandler;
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
      let childByName = this._window.findChildByName("cancel_link_region");
      if (childByName != null && !childByName.visible) {
        childByName.visible = true;
      }
    }
    this.initLayout();
    if (this._claimId) {
      this._r5fb36127e92e46(this._claimId);
    } else {
      this._rbd55bf5b76f9db();
      this._r1cd78be193e4cf();
    }
  }
  _rbd55bf5b76f9db() {
    if (this._window) {
      if (this._claimId) {
        this._window.visible = true;
      }
      this._toolbar?.extensionView?.attachExtension(
        `${ToolbarDisplayExtensionIds.NEW_FEATURE}_${this._key}`,
        this._window,
      );
    }
  }
  _r5fb36127e92e46(e) {
    let communication = this._notifications?.communication;
    if (communication) {
      this._re70cf1a898eb45 = new HasClaimedProductResponseMessageEvent((r) => {
        let parser = r.getParser();
        if (!(this._disposed || !this._re70cf1a898eb45 || parser.claimId !== e)) {
          communication.removeHabboConnectionMessageEvent(this._re70cf1a898eb45);
          this._re70cf1a898eb45 = null;
          if (parser.hasClaimed) {
            this.dispose();
            return;
          }
          this._rbd55bf5b76f9db();
          if (this.getString(`notifications.new_feature.auto_open_condition.${this._key}`) === `not_claimed:${e}`) {
            this.openConfiguredLink();
          }
        }
      });
      this._rb44a3fb46f7c13 = new ClaimProductResultMessageEvent((r) => {
        let { claimId: parser, result: parser2 } = r.getParser();
        if (!(this._disposed || parser !== e)) {
          this._r931c1fce2ca8a2 = false;
          if (parser2 !== NewFeatureNotification.AUTO_OPEN_DELAY_MS) {
            this.dispose();
          }
        }
      });
      communication.addHabboConnectionMessageEvent(this._re70cf1a898eb45);
      communication.addHabboConnectionMessageEvent(this._rb44a3fb46f7c13);
      communication.connection.send(new HasClaimedProductMessageComposer(e));
    }
  }
  _r3b45f2a68e6ca5(e) {
    if (this._re70cf1a898eb45 || this._r931c1fce2ca8a2 || !this._windowManager || !this._localizations) return;
    if (this._r083ea356eebdad) {
      this._r083ea356eebdad.bringToFront();
      return;
    }
    let t = `claim_product.${e}`;
    let localization = this._localizations.getLocalization(`${t}.title`);
    let localization2 = this._localizations.getLocalization(`${t}.desc`);
    let localization3 = this._localizations.getLocalization("special_items.claim");
    if (!localization || !localization2 || !localization3) return;
    let o =
      HabboAlertDialogFlag.BUTTON_OK |
      HabboAlertDialogFlag.BUTTON_CANCEL |
      HabboAlertDialogFlag.TEXT_TITLE |
      HabboAlertDialogFlag.TEXT_SUMMARY;
    this._r083ea356eebdad = this._windowManager.confirm(localization, localization2, o, (f, l) => {
      if (!(!this._r083ea356eebdad || f !== this._r083ea356eebdad)) {
        this._r083ea356eebdad.dispose();
        this._r083ea356eebdad = null;
        if (l.type === WindowEvent.WINDOW_EVENT_OK) {
          this._r931c1fce2ca8a2 =
            this._notifications?.communication?.connection.send(new ClaimProductMessageComposer(e)) ?? false;
        }
      }
    });
    let d = this.getString(`${t}.image`).trim();
    if (d) {
      this._r083ea356eebdad?._r2bd26f38bb7373?.(d);
    }
    let buttonCaption = this._r083ea356eebdad?.getButtonCaption(HabboAlertDialogFlag.BUTTON_OK);
    if (buttonCaption) {
      buttonCaption.text = localization3;
      this._r083ea356eebdad?.setButtonCaption(HabboAlertDialogFlag.BUTTON_OK, buttonCaption);
    }
  }
  _r1cd78be193e4cf() {
    let string = this.getString("notifications.new_feature.auto_open_condition." + this._key);
    if (string == null || string.length === 0) return;
    let t = string.split(":");
    if (!(t.length !== 2 || t[0] !== NewFeatureNotification.AUTO_OPEN_CONDITION_NOT_CLAIMED || t[1].length === 0)) {
      this._autoOpenClaimId = t[1];
      this._autoOpenTimer = new Timer(NewFeatureNotification._rcd904ba52f03a8, 1);
      this._autoOpenTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onAutoOpenTimerComplete);
      this._autoOpenMessageEvents = [
        new HasClaimedProductResponseMessageEvent((event) => this.onHasClaimedProductResponse(event)),
        new ClaimProductResultMessageEvent((event) => this.onClaimProductResult(event)),
      ];
      for (let r of this._autoOpenMessageEvents) this._notifications.communication.addHabboConnectionMessageEvent(r);
      this._toolbar.events.addEventListener(HabboToolbarEvent.RESIZED, this.onToolbarStateChanged);
      this._notifications.communication.connection.send(new HasClaimedProductMessageComposer(this._autoOpenClaimId));
    }
  }
  onHasClaimedProductResponse(hasClaimedProductResponseMessageEvent) {
    let parser = hasClaimedProductResponseMessageEvent.getParser();
    if (parser.claimId === this._autoOpenClaimId) {
      if (parser.hasClaimed) {
        this.stopAutoOpen();
        return;
      }
      this._autoOpenPending = true;
      this.onToolbarStateChanged();
    }
  }
  onClaimProductResult(claimProductResultMessageEvent) {
    let parser = claimProductResultMessageEvent.getParser();
    if (parser.claimId === this._autoOpenClaimId && (parser.result === 0 || parser.result === 1)) {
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
      for (let e of this._autoOpenMessageEvents) this._notifications.communication.removeHabboConnectionMessageEvent(e);
      this._autoOpenMessageEvents = null;
      this._autoOpenClaimId = null;
      this._autoOpenPending = false;
    }
  }
  initLayout() {
    let string = this.getString(`notifications.new_feature.image.${this._key}`);
    let t = this.getString(`notifications.new_feature.color.${this._key}`);
    if (t.length === 0) {
      t = NewFeatureNotification.BG_COLOR_NORMAL;
    }
    let childByName = this._window?.findChildByName("desc");
    if (childByName != null) {
      childByName.text = this._localizations?.getLocalization(`notifications.new_feature.${this._key}.desc`) ?? "";
    }
    let childByName2 = this._window?.findChildByName("static_bitmap");
    if (childByName2 != null) {
      childByName2.assetUri = string;
    }
    let s = ColorConverter.hexToUint(t);
    let childByName3 = this._window?.findChildByName("border") ?? this._window;
    if (childByName3 != null) {
      childByName3.color = s;
    }
    let d = ColorConverter.rgbToHSL(s);
    let c = this._window?.findChildByName("open_button");
    if (c != null) {
      let f = (255 - Math.trunc((255 - Number(d & 255)) / 2)) | (Number(d) & 16776960);
      c.color = ColorConverter.hslToRGB(f);
    }
    if (this._featureType === NewFeatureNotification.FEATURE_TYPE_COUNTDOWN) {
      let childByName = this._window?.findChildByName("countdown_widget");
      if (childByName != null) {
        let widget = childByName.widget;
        widget.seconds = this._countdownSecondsLeft;
        widget.running = true;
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
    let childByName = this._window.findChildByName("cancel_link_region");
    if (childByName != null && !childByName.visible) {
      childByName.visible = true;
    }
    if (this._claimId) {
      this._r3b45f2a68e6ca5(this._claimId);
      return;
    }
    let string = this.getString(`notifications.new_feature.internal_link.${this._key}`);
    if (string !== "") {
      this._toolbar?.context.createLinkEvent(string);
      return;
    }
    let string2 = this.getString(`notifications.new_feature.external_link.${this._key}`);
    if (string2 !== "") {
      HabboWebTools.openWebPage(string2, HabboWebTools.WINDOW_HABBO_MAIN);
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
