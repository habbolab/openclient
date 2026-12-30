var HabboNotificationItemView = class HabboNotificationItemView {
  constructor(localizations, soundAsset, windowManagerComponent, styleConfig, viewConfig, notificationItem) {
    this._localizations = localizations;
    this._styleConfig = styleConfig;
    this._viewConfig = viewConfig;
    let layoutAsset = soundAsset;
    if (
      layoutAsset == null ||
      ((this._window = windowManagerComponent.buildFromXML(layoutAsset.content, 1)), this._window == null)
    )
      return;
    let window = this._window;
    let desktopWindow = window.context?.getDesktopWindow?.() ?? null;
    window.tags.push("notificationview");
    desktopWindow?.addEventListener?.(WindowEvent.WINDOW_EVENT_RESIZED, this.onRoomViewResized);
    window.procedure = this.onWindowEvent;
    window.blend = 0;
    window.visible = false;
    if (notificationItem instanceof PicnicNotificationItem) {
      notificationItem.prepare(window);
    }
    let notificationText = this._window.findChildByTag("notification_text");
    this._resizeMargin = notificationText != null ? this._window.height - notificationText.bottom : 15;
    this._initialHeight = this._window.height;
    this._margin = 4;
    this._targetMargin = this._margin;
    this._blend = 0;
    this._state = HabboNotificationItemView.STATE_IDLE;
    if (notificationItem.style.styleName === NotificationType.NFT_OPENING) {
      this.showNftOpeningNotification(notificationItem);
    } else {
      if (notificationItem.style.styleName === NotificationType.TREASURE_HUNT) {
        this.showTreasureHuntNotification(notificationItem);
      } else {
        if (notificationItem.style.styleName === NotificationType.WIRED) {
          this.showWiredNotification(notificationItem);
        } else {
          this.showNormalNotification(notificationItem);
        }
      }
    }
  }
  static {
    __name(this, "HabboNotificationItemView");
  }
  static MAX_HEIGHT = 70;
  static SIDE_MARGIN = 5;
  static MOVE_DURATION_MS = 220;
  static STATE_IDLE = 0;
  static STATE_FADE_IN = 1;
  static STATE_DISPLAY = 2;
  static STATE_FADE_OUT = 3;
  static STATE_SWIPE_OUT = 4;
  _window = null;
  _item = null;
  _hovering = false;
  _fadeInElapsed = 0;
  _fadeOutElapsed = 0;
  _swipeOutElapsed = 0;
  _displayElapsed = 0;
  _margin = 4;
  _targetMargin = 4;
  _blend = 0;
  _resizeMargin = 15;
  _initialHeight = 0;
  _state = HabboNotificationItemView.STATE_IDLE;
  _swipeStartX = 0;
  _toggleButtonCallback = null;
  _isStopped = false;
  get disposed() {
    return this._window == null;
  }
  get ready() {
    return this._state === HabboNotificationItemView.STATE_IDLE;
  }
  get readyOrFading() {
    return (
      this._state === HabboNotificationItemView.STATE_IDLE || this._state === HabboNotificationItemView.STATE_FADE_OUT
    );
  }
  get verticalPosition() {
    return this._margin;
  }
  get notificationId() {
    return this._item?.notificationId ?? null;
  }
  get content() {
    return this._item?.content ?? null;
  }
  get styleName() {
    return this._item?.style?.styleName ?? null;
  }
  get staysVisible() {
    return this._item != null && hasExtraDataKey(this._item.style.extraData, NotificationExtraDataKey.STAY);
  }
  get height() {
    return this._viewConfig.hasKey("height")
      ? Number(this._viewConfig.getValue("height") ?? 0)
      : (this._window?.height ?? 0);
  }
  get item() {
    return this._item;
  }
  dispose() {
    if (this._window != null) {
      this._window.context
        ?.getDesktopWindow?.()
        ?.removeEventListener?.(WindowEvent.WINDOW_EVENT_RESIZED, this.onRoomViewResized);
      this._window.dispose();
      this._window = null;
    }
    if (this._item != null) {
      this._item.dispose();
      this._item = null;
    }
    this._toggleButtonCallback = null;
  }
  replaceIcon(badgeImageReadyEvent) {
    if (badgeImageReadyEvent.badgeId === this._item?.style.iconSrc && badgeImageReadyEvent.badgeImage != null) {
      this.setNotificationIcon(badgeImageReadyEvent.badgeImage);
    }
  }
  update(deltaTime) {
    if (this._item instanceof PicnicNotificationItem && this._window && !this._item.refresh(this._window)) {
      this.startIdling();
      return;
    }
    switch ((this.animatePosition(deltaTime), this._state)) {
      case HabboNotificationItemView.STATE_IDLE:
        break;
      case HabboNotificationItemView.STATE_FADE_IN: {
        this._fadeInElapsed += deltaTime;
        let fadeInProgress = this._fadeInElapsed / Number(this._viewConfig.getValue("time_fade_in") ?? 1);
        if (this._fadeInElapsed > Number(this._viewConfig.getValue("time_fade_in") ?? 0)) {
          this.startDisplay();
        }
        this.adjustBlend(fadeInProgress);
        break;
      }
      case HabboNotificationItemView.STATE_DISPLAY:
        this._displayElapsed += deltaTime;
        if (this._displayElapsed > this.displayTime && !this._hovering && !this.staysVisible) {
          this.startFadeOut();
        }
        break;
      case HabboNotificationItemView.STATE_FADE_OUT: {
        this._fadeOutElapsed += deltaTime;
        let fadeOutProgress = 1 - this._fadeOutElapsed / Number(this._viewConfig.getValue("time_fade_out") ?? 1);
        this.adjustBlend(fadeOutProgress);
        if (this._fadeOutElapsed > Number(this._viewConfig.getValue("time_fade_out") ?? 0)) {
          this.startIdling();
        }
        break;
      }
      case HabboNotificationItemView.STATE_SWIPE_OUT: {
        this._swipeOutElapsed += deltaTime;
        let swipeOutProgress = this._swipeOutElapsed / Number(this._viewConfig.getValue("time_swipe_out") ?? 1);
        this.adjustSwipeOut(swipeOutProgress);
        if (this._swipeOutElapsed > Number(this._viewConfig.getValue("time_swipe_out") ?? 0)) {
          this.startIdling();
        }
        break;
      }
    }
  }
  remove() {
    if (!(
      this._window == null ||
      this._state === HabboNotificationItemView.STATE_IDLE ||
      this._state === HabboNotificationItemView.STATE_FADE_OUT
    )) {
      this._hovering = false;
      this.startFadeOut();
    }
  }
  reposition(verticalPosition = -1) {
    if (this._window == null) return;
    let window = this._window;
    let desktopWindow = window.context?.getDesktopWindow?.();
    if (desktopWindow != null) {
      if (verticalPosition !== -1) {
        this._margin = verticalPosition;
        this._targetMargin = verticalPosition;
      }
      window.x = desktopWindow.width - window.width - HabboNotificationItemView.SIDE_MARGIN;
      window.y = this._margin;
      this._swipeStartX = window.x;
    }
  }
  setVerticalTarget(targetMargin) {
    this._targetMargin = targetMargin;
  }
  get displayTime() {
    return this._item != null && hasExtraDataKey(this._item.style.extraData, NotificationExtraDataKey.TIME_DISPLAY)
      ? Number(getExtraDataValue(this._item.style.extraData, NotificationExtraDataKey.TIME_DISPLAY) ?? 0)
      : Number(this._viewConfig.getValue("time_display") ?? 0);
  }
  showTreasureHuntNotification(notificationItem) {
    let treasureHuntImage = this._window?.findChildByName("treasure_hunt_image");
    if (treasureHuntImage != null) {
      treasureHuntImage.visible = notificationItem.style.icon == null;
    }
    this.showNormalNotification(notificationItem);
  }
  showWiredNotification(notificationItem) {
    if (hasExtraDataKey(notificationItem.style.extraData, NotificationExtraDataKey.TOGGLE_BUTTON_CALLBACK)) {
      let extraDataValue = getExtraDataValue(
        notificationItem.style.extraData,
        NotificationExtraDataKey.TOGGLE_BUTTON_CALLBACK,
      );
      this._toggleButtonCallback = typeof extraDataValue == "function" ? extraDataValue : null;
      let button = this._window?.findChildByTag("button");
      this._isStopped = false;
      if (button != null) {
        button.caption = "${notification.stop}";
        button.visible = true;
        button.addEventListener(WindowMouseEvent.CLICK, this.onToggleButtonClicked);
      }
    }
    this.showNormalNotification(notificationItem);
  }
  onToggleButtonClicked = __name((event) => {
    if (this._state !== HabboNotificationItemView.STATE_DISPLAY) return;
    let button = this._window?.findChildByTag("button");
    this._isStopped = !this._isStopped;
    if (button != null) {
      button.caption = this._isStopped ? "${notification.resume}" : "${notification.stop}";
    }
    this._toggleButtonCallback?.(this._isStopped);
  }, "onToggleButtonClicked");
  showNftOpeningNotification(item) {
    this.setNotificationText(item.content);
    let extraDataValue = getExtraDataValue(item.style.extraData, NotificationExtraDataKey.PRODUCT, 0);
    let rarity = String(getExtraDataValue(item.style.extraData, NotificationExtraDataKey.RARITY, 1) ?? "");
    let rarityColor = Number(getExtraDataValue(item.style.extraData, NotificationExtraDataKey.RARITY_COLOR, 2) ?? 0);
    let widget = this._window?.findChildByName("icon_widget")?.widget;
    if (widget != null) {
      widget.productInfo = extraDataValue;
    }
    let rarityText = this._window?.findChildByName("rarity_text");
    if (rarityText != null) {
      rarityText.caption = `${this._localizations.getLocalization("collectibles.item.rarity")}: ${rarity}`;
      rarityText.color = rarityColor;
    }
    this._item = item;
    this.reposition();
    this.startFadeIn();
  }
  showNormalNotification(item) {
    this.setNotificationText(item.content);
    if (item.style.iconAssetUri == null) this.setNotificationIcon(item.style.icon);
    else {
      let notificationIconStatic = this._window?.findChildByTag("notification_icon_static");
      if (notificationIconStatic != null) {
        notificationIconStatic.assetUri = item.style.iconAssetUri;
      }
    }
    this._item = item;
    this.reposition();
    this.startFadeIn();
  }
  setNotificationText(text) {
    let notificationText = this._window?.findChildByTag("notification_text");
    if (!(notificationText == null || this._window == null)) {
      if (this._viewConfig.hasKey("height")) {
        this._window.height = 0;
        notificationText.text = text;
        notificationText.height = notificationText.textHeight + this._resizeMargin;
        if (this._window.height < this._initialHeight) {
          this._window.height = this._initialHeight;
        }
      } else {
        notificationText.text = text;
      }
    }
  }
  setNotificationIcon(bitmapData) {
    let notificationIcon = this._window?.findChildByTag("notification_icon");
    if (notificationIcon == null) return;
    if (bitmapData == null) {
      notificationIcon.bitmap = null;
      return;
    }
    let paddedIcon;
    if (bitmapData.width < notificationIcon.width && bitmapData.height < notificationIcon.height) {
      paddedIcon = new BitmapData(notificationIcon.width, notificationIcon.height, true, 0);
      let offsetX = (notificationIcon.width - bitmapData.width) / 2;
      let offsetY = (notificationIcon.height - bitmapData.height) / 2;
      paddedIcon.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(offsetX, offsetY));
    } else if (bitmapData.width < bitmapData.height) {
      paddedIcon = new BitmapData(bitmapData.height, bitmapData.height, true, 0);
      let offsetX = (bitmapData.height - bitmapData.width) / 2;
      paddedIcon.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(offsetX, 0));
    } else if (bitmapData.width > bitmapData.height) {
      paddedIcon = new BitmapData(bitmapData.width, bitmapData.width, true, 0);
      let offsetY = (bitmapData.width - bitmapData.height) / 2;
      paddedIcon.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(0, offsetY));
    } else {
      paddedIcon = new BitmapData(bitmapData.width, bitmapData.height);
      paddedIcon.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(0, 0));
    }
    notificationIcon.bitmap = paddedIcon;
  }
  startFadeIn() {
    this._fadeInElapsed = 0;
    this._state = HabboNotificationItemView.STATE_FADE_IN;
    this._window.visible = true;
  }
  startFadeOut() {
    this._fadeOutElapsed = 0;
    this._state = HabboNotificationItemView.STATE_FADE_OUT;
  }
  startSwipeOut() {
    this._swipeOutElapsed = 0;
    this._state = HabboNotificationItemView.STATE_SWIPE_OUT;
  }
  startDisplay() {
    this._displayElapsed = 0;
    this._state = HabboNotificationItemView.STATE_DISPLAY;
  }
  startIdling() {
    this._state = HabboNotificationItemView.STATE_IDLE;
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  onWindowEvent = __name((event, window) => {
    if (event == null) return;
    let target = event.target;
    if (event.type === WindowMouseEvent.CLICK && target?.tags.indexOf("slide_notification_away") !== -1) {
      if (!this.staysVisible || this._item instanceof PicnicNotificationItem) {
        this.startSwipeOut();
      }
      return;
    }
    if (event.type === WindowMouseEvent.OVER) {
      this._hovering = true;
    } else {
      if (event.type === WindowMouseEvent.OUT) {
        this._hovering = false;
      } else {
        if (event.type === WindowMouseEvent.CLICK && this._item != null) {
          this._item.ExecuteUiLinks();
          if (!this.staysVisible) {
            this.startFadeOut();
          }
        }
      }
    }
  }, "onWindowEvent");
  onRoomViewResized = __name((event) => {
    this.reposition();
  }, "onRoomViewResized");
  adjustBlend(blend) {
    this._blend = Math.min(1, Math.max(0, blend));
    if (this._window != null) {
      this._window.blend = this._blend;
    }
  }
  adjustSwipeOut(progress) {
    if (this._window != null) {
      this._window.x = this._swipeStartX + progress * Number(this._viewConfig.getValue("distance_swipe_out") ?? 0);
    }
  }
  animatePosition(deltaTime) {
    if (this._window == null || this._margin === this._targetMargin) return;
    let distance = this._targetMargin - this._margin;
    let progress = deltaTime / HabboNotificationItemView.MOVE_DURATION_MS;
    if (progress > 1) {
      progress = 1;
    }
    let easedProgress = 1 - (1 - progress) * (1 - progress);
    let step = Math.round(distance * easedProgress);
    if (step === 0) {
      step = distance > 0 ? 1 : -1;
    }
    if (Math.abs(step) >= Math.abs(distance)) {
      this._margin = this._targetMargin;
    } else {
      this._margin += step;
    }
    this._window.y = this._margin;
  }
};
