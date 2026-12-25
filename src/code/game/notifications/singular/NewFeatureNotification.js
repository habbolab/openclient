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
  static AUTO_OPEN_TIMER_DELAY_MS = 5e3;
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
  _claimConfirmDialog = null;
  _isClaimPending = false;
  _expiryTimeoutId = null;
  _hasClaimedResponseEvent = null;
  _claimResultEvent = null;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (this._disposed) return;
    this.stopAutoOpen();
    if (this._expiryTimeoutId !== null) {
      clearTimeout(this._expiryTimeoutId);
    }
    this._claimConfirmDialog?.dispose();
    this._claimConfirmDialog = null;
    let communication = this._notifications?.communication;
    if (this._hasClaimedResponseEvent) {
      communication?.removeHabboConnectionMessageEvent(this._hasClaimedResponseEvent);
    }
    if (this._claimResultEvent) {
      communication?.removeHabboConnectionMessageEvent(this._claimResultEvent);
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
  onTime = __name((event) => {
    if (this._disposed) return;
    let { timeStr: parser, secondsUntil } = event.getParser();
    if (this._waitingForExpirySeconds && parser === this._expiryTimeString) {
      this._waitingForExpirySeconds = false;
      if (secondsUntil <= 0) {
        this.dispose();
        return;
      }
      if (this._claimId) {
        this.scheduleExpiryCheck(Date.now() + secondsUntil * 1e3);
      }
    }
    if (this._waitingForCountdownSeconds && parser === this._countDownToTimeString) {
      this._waitingForCountdownSeconds = false;
      this._countdownSecondsLeft = Math.max(0, secondsUntil);
    }
    this.tryInitialize();
  }, "onTime");
  scheduleExpiryCheck(expiryTime) {
    let remainingMs = expiryTime - Date.now();
    if (remainingMs <= 0) {
      this.dispose();
      return;
    }
    this._expiryTimeoutId = setTimeout(() => this.scheduleExpiryCheck(expiryTime), Math.min(remainingMs, 2147483647));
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
    let assetName =
      this._featureType === NewFeatureNotification.FEATURE_TYPE_NORMAL
        ? "new_feature_notification_xml"
        : `new_feature_notification_${this._featureType}_xml`;
    let notificationAsset = this._assets?.getAssetByName(assetName);
    if (
      notificationAsset == null ||
      ((this._window = this._windowManager?.buildFromXML(notificationAsset.content)), this._window == null)
    )
      return;
    if (this._claimId) {
      this._window.visible = false;
    }
    this._window.procedure = this.eventHandler;
    let hoverRegion = null;
    if (this._featureType === NewFeatureNotification.FEATURE_TYPE_NORMAL) {
      this._linkText = this._window.findChildByName("cancel_link");
      hoverRegion = this._window.findChildByName("cancel_link_region");
    } else {
      if (
        this._featureType === NewFeatureNotification.FEATURE_TYPE_PROMO ||
        this._featureType === NewFeatureNotification.FEATURE_TYPE_COUNTDOWN
      ) {
        this._linkText = this._window.findChildByName("desc");
        hoverRegion = this._window;
      }
    }
    if (hoverRegion != null) {
      hoverRegion.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      hoverRegion.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    }
    if (this._featureType === NewFeatureNotification.FEATURE_TYPE_COUNTDOWN) {
      let cancelLinkRegion = this._window.findChildByName("cancel_link_region");
      if (cancelLinkRegion != null && !cancelLinkRegion.visible) {
        cancelLinkRegion.visible = true;
      }
    }
    this.initLayout();
    if (this._claimId) {
      this.checkClaimStatus(this._claimId);
    } else {
      this.attachToToolbar();
      this.setupAutoOpen();
    }
  }
  attachToToolbar() {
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
  checkClaimStatus(claimId) {
    let communication = this._notifications?.communication;
    if (communication) {
      this._hasClaimedResponseEvent = new HasClaimedProductResponseMessageEvent((messageEvent) => {
        let parser = messageEvent.getParser();
        if (!(this._disposed || !this._hasClaimedResponseEvent || parser.claimId !== claimId)) {
          communication.removeHabboConnectionMessageEvent(this._hasClaimedResponseEvent);
          this._hasClaimedResponseEvent = null;
          if (parser.hasClaimed) {
            this.dispose();
            return;
          }
          this.attachToToolbar();
          if (
            this.getString(`notifications.new_feature.auto_open_condition.${this._key}`) === `not_claimed:${claimId}`
          ) {
            this.openConfiguredLink();
          }
        }
      });
      this._claimResultEvent = new ClaimProductResultMessageEvent((messageEvent) => {
        let { claimId: parser, result } = messageEvent.getParser();
        if (!(this._disposed || parser !== claimId)) {
          this._isClaimPending = false;
          if (result !== NewFeatureNotification.AUTO_OPEN_DELAY_MS) {
            this.dispose();
          }
        }
      });
      communication.addHabboConnectionMessageEvent(this._hasClaimedResponseEvent);
      communication.addHabboConnectionMessageEvent(this._claimResultEvent);
      communication.connection.send(new HasClaimedProductMessageComposer(claimId));
    }
  }
  showClaimDialog(claimId) {
    if (this._hasClaimedResponseEvent || this._isClaimPending || !this._windowManager || !this._localizations) return;
    if (this._claimConfirmDialog) {
      this._claimConfirmDialog.bringToFront();
      return;
    }
    let keyPrefix = `claim_product.${claimId}`;
    let localization = this._localizations.getLocalization(`${keyPrefix}.title`);
    let descLocalization = this._localizations.getLocalization(`${keyPrefix}.desc`);
    let claimLocalization = this._localizations.getLocalization("special_items.claim");
    if (!localization || !descLocalization || !claimLocalization) return;
    let dialogFlags =
      HabboAlertDialogFlag.BUTTON_OK |
      HabboAlertDialogFlag.BUTTON_CANCEL |
      HabboAlertDialogFlag.TEXT_TITLE |
      HabboAlertDialogFlag.TEXT_SUMMARY;
    this._claimConfirmDialog = this._windowManager.confirm(
      localization,
      descLocalization,
      dialogFlags,
      (dialog, event) => {
        if (!(!this._claimConfirmDialog || dialog !== this._claimConfirmDialog)) {
          this._claimConfirmDialog.dispose();
          this._claimConfirmDialog = null;
          if (event.type === WindowEvent.WINDOW_EVENT_OK) {
            this._isClaimPending =
              this._notifications?.communication?.connection.send(new ClaimProductMessageComposer(claimId)) ?? false;
          }
        }
      },
    );
    let imageName = this.getString(`${keyPrefix}.image`).trim();
    if (imageName) {
      this._claimConfirmDialog?.addIllustration?.(imageName);
    }
    let buttonCaption = this._claimConfirmDialog?.getButtonCaption(HabboAlertDialogFlag.BUTTON_OK);
    if (buttonCaption) {
      buttonCaption.text = claimLocalization;
      this._claimConfirmDialog?.setButtonCaption(HabboAlertDialogFlag.BUTTON_OK, buttonCaption);
    }
  }
  setupAutoOpen() {
    let string = this.getString("notifications.new_feature.auto_open_condition." + this._key);
    if (string == null || string.length === 0) return;
    let conditionParts = string.split(":");
    if (!(
      conditionParts.length !== 2 ||
      conditionParts[0] !== NewFeatureNotification.AUTO_OPEN_CONDITION_NOT_CLAIMED ||
      conditionParts[1].length === 0
    )) {
      this._autoOpenClaimId = conditionParts[1];
      this._autoOpenTimer = new Timer(NewFeatureNotification.AUTO_OPEN_TIMER_DELAY_MS, 1);
      this._autoOpenTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onAutoOpenTimerComplete);
      this._autoOpenMessageEvents = [
        new HasClaimedProductResponseMessageEvent((event) => this.onHasClaimedProductResponse(event)),
        new ClaimProductResultMessageEvent((event) => this.onClaimProductResult(event)),
      ];
      for (let messageEvent of this._autoOpenMessageEvents)
        this._notifications.communication.addHabboConnectionMessageEvent(messageEvent);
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
  onToolbarStateChanged = __name((event = null) => {
    if (this._autoOpenPending && this._toolbar.getToolbarState() === HabboToolbarEnum.TOOLBAR_STATE_HOTEL_VIEW) {
      if (!this._autoOpenTimer.running) {
        this._autoOpenTimer.start();
      }
    } else {
      this._autoOpenTimer.reset();
    }
  }, "onToolbarStateChanged");
  onAutoOpenTimerComplete = __name((event) => {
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
      for (let messageEvent of this._autoOpenMessageEvents)
        this._notifications.communication.removeHabboConnectionMessageEvent(messageEvent);
      this._autoOpenMessageEvents = null;
      this._autoOpenClaimId = null;
      this._autoOpenPending = false;
    }
  }
  initLayout() {
    let string = this.getString(`notifications.new_feature.image.${this._key}`);
    let colorString = this.getString(`notifications.new_feature.color.${this._key}`);
    if (colorString.length === 0) {
      colorString = NewFeatureNotification.BG_COLOR_NORMAL;
    }
    let description = this._window?.findChildByName("desc");
    if (description != null) {
      description.text = this._localizations?.getLocalization(`notifications.new_feature.${this._key}.desc`) ?? "";
    }
    let staticBitmap = this._window?.findChildByName("static_bitmap");
    if (staticBitmap != null) {
      staticBitmap.assetUri = string;
    }
    let color = ColorConverter.hexToUint(colorString);
    let border = this._window?.findChildByName("border") ?? this._window;
    if (border != null) {
      border.color = color;
    }
    let hsl = ColorConverter.rgbToHSL(color);
    let openButton = this._window?.findChildByName("open_button");
    if (openButton != null) {
      let lightHsl = (255 - Math.trunc((255 - Number(hsl & 255)) / 2)) | (Number(hsl) & 16776960);
      openButton.color = ColorConverter.hslToRGB(lightHsl);
    }
    if (this._featureType === NewFeatureNotification.FEATURE_TYPE_COUNTDOWN) {
      let countdownWidget = this._window?.findChildByName("countdown_widget");
      if (countdownWidget != null) {
        let widget = countdownWidget.widget;
        widget.seconds = this._countdownSecondsLeft;
        widget.running = true;
      }
    }
  }
  eventHandler = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK)
      switch (window.name) {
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
    let cancelLinkRegion = this._window.findChildByName("cancel_link_region");
    if (cancelLinkRegion != null && !cancelLinkRegion.visible) {
      cancelLinkRegion.visible = true;
    }
    if (this._claimId) {
      this.showClaimDialog(this._claimId);
      return;
    }
    let string = this.getString(`notifications.new_feature.internal_link.${this._key}`);
    if (string !== "") {
      this._toolbar?.context.createLinkEvent(string);
      return;
    }
    let externalLink = this.getString(`notifications.new_feature.external_link.${this._key}`);
    if (externalLink !== "") {
      HabboWebTools.openWebPage(externalLink, HabboWebTools.WINDOW_HABBO_MAIN);
    }
  }
  onMouseOver = __name((event) => {
    if (this._linkText != null) {
      this._linkText.textColor = NewFeatureNotification.LINK_COLOR_HIGHLIGHT;
    }
  }, "onMouseOver");
  onMouseOut = __name((event) => {
    if (this._linkText != null) {
      this._linkText.textColor = NewFeatureNotification.LINK_COLOR_NORMAL;
    }
  }, "onMouseOut");
  getString(key) {
    return this._toolbar?.getProperty(key) ?? "";
  }
};
