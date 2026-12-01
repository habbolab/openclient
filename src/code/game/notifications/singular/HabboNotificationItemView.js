var HabboNotificationItemView = class HabboNotificationItemView {
  constructor(e, t, r, a, s, o) {
    this._localizations = e;
    this._styleConfig = a;
    this._viewConfig = s;
    let d = t;
    if (d == null || ((this._window = r.buildFromXML(d.content, 1)), this._window == null)) return;
    let c = this._window;
    let f = c.context?.getDesktopWindow?.() ?? null;
    c.tags.push("notificationview");
    f?.addEventListener?.(WindowEvent.WINDOW_EVENT_RESIZED, this.onRoomViewResized);
    c.procedure = this.onWindowEvent;
    c.blend = 0;
    c.visible = false;
    let l = this._window.findChildByTag("notification_text");
    this._resizeMargin = l != null ? this._window.height - l.bottom : 15;
    this._initialHeight = this._window.height;
    this._margin = 4;
    this._targetMargin = this._margin;
    this._blend = 0;
    this._state = HabboNotificationItemView.STATE_IDLE;
    if (o.style.styleName === NotificationType.NFT_OPENING) {
      this.showNftOpeningNotification(o);
    } else {
      if (o.style.styleName === NotificationType.TREASURE_HUNT) {
        this.showTreasureHuntNotification(o);
      } else {
        if (o.style.styleName === NotificationType.WIRED) {
          this.showWiredNotification(o);
        } else {
          this.showNormalNotification(o);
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
  replaceIcon(e) {
    if (e.badgeId === this._item?.style.iconSrc && e.badgeImage != null) {
      this.setNotificationIcon(e.badgeImage);
    }
  }
  update(e) {
    switch ((this.animatePosition(e), this._state)) {
      case HabboNotificationItemView.STATE_IDLE:
        break;
      case HabboNotificationItemView.STATE_FADE_IN: {
        this._fadeInElapsed += e;
        let t = this._fadeInElapsed / Number(this._viewConfig.getValue("time_fade_in") ?? 1);
        if (this._fadeInElapsed > Number(this._viewConfig.getValue("time_fade_in") ?? 0)) {
          this.startDisplay();
        }
        this.adjustBlend(t);
        break;
      }
      case HabboNotificationItemView.STATE_DISPLAY:
        this._displayElapsed += e;
        if (this._displayElapsed > this.displayTime && !this._hovering && !this.staysVisible) {
          this.startFadeOut();
        }
        break;
      case HabboNotificationItemView.STATE_FADE_OUT: {
        this._fadeOutElapsed += e;
        let t = 1 - this._fadeOutElapsed / Number(this._viewConfig.getValue("time_fade_out") ?? 1);
        this.adjustBlend(t);
        if (this._fadeOutElapsed > Number(this._viewConfig.getValue("time_fade_out") ?? 0)) {
          this.startIdling();
        }
        break;
      }
      case HabboNotificationItemView.STATE_SWIPE_OUT: {
        this._swipeOutElapsed += e;
        let t = this._swipeOutElapsed / Number(this._viewConfig.getValue("time_swipe_out") ?? 1);
        this.adjustSwipeOut(t);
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
  reposition(e = -1) {
    if (this._window == null) return;
    let t = this._window;
    let r = t.context?.getDesktopWindow?.();
    if (r != null) {
      if (e !== -1) {
        this._margin = e;
        this._targetMargin = e;
      }
      t.x = r.width - t.width - HabboNotificationItemView.SIDE_MARGIN;
      t.y = this._margin;
      this._swipeStartX = t.x;
    }
  }
  setVerticalTarget(e) {
    this._targetMargin = e;
  }
  get displayTime() {
    return this._item != null && hasExtraDataKey(this._item.style.extraData, NotificationExtraDataKey.TIME_DISPLAY)
      ? Number(getExtraDataValue(this._item.style.extraData, NotificationExtraDataKey.TIME_DISPLAY) ?? 0)
      : Number(this._viewConfig.getValue("time_display") ?? 0);
  }
  showTreasureHuntNotification(e) {
    let t = this._window?.findChildByName("treasure_hunt_image");
    if (t != null) {
      t.visible = e.style.icon == null;
    }
    this.showNormalNotification(e);
  }
  showWiredNotification(e) {
    if (hasExtraDataKey(e.style.extraData, NotificationExtraDataKey.TOGGLE_BUTTON_CALLBACK)) {
      let t = getExtraDataValue(e.style.extraData, NotificationExtraDataKey.TOGGLE_BUTTON_CALLBACK);
      this._toggleButtonCallback = typeof t == "function" ? t : null;
      let r = this._window?.findChildByTag("button");
      this._isStopped = false;
      if (r != null) {
        r.caption = "${notification.stop}";
        r.visible = true;
        r.addEventListener(WindowMouseEvent.CLICK, this.onToggleButtonClicked);
      }
    }
    this.showNormalNotification(e);
  }
  onToggleButtonClicked = __name((e) => {
    if (this._state !== HabboNotificationItemView.STATE_DISPLAY) return;
    let t = this._window?.findChildByTag("button");
    this._isStopped = !this._isStopped;
    if (t != null) {
      t.caption = this._isStopped ? "${notification.resume}" : "${notification.stop}";
    }
    this._toggleButtonCallback?.(this._isStopped);
  }, "onToggleButtonClicked");
  showNftOpeningNotification(e) {
    this.setNotificationText(e.content);
    let t = getExtraDataValue(e.style.extraData, NotificationExtraDataKey.PRODUCT, 0);
    let r = String(getExtraDataValue(e.style.extraData, NotificationExtraDataKey.RARITY, 1) ?? "");
    let a = Number(getExtraDataValue(e.style.extraData, NotificationExtraDataKey.RARITY_COLOR, 2) ?? 0);
    let o = this._window?.findChildByName("icon_widget")?.widget;
    if (o != null) {
      o.productInfo = t;
    }
    let d = this._window?.findChildByName("rarity_text");
    if (d != null) {
      d.caption = `${this._localizations.getLocalization("collectibles.item.rarity")}: ${r}`;
      d.color = a;
    }
    this._item = e;
    this.reposition();
    this.startFadeIn();
  }
  showNormalNotification(e) {
    this.setNotificationText(e.content);
    if (e.style.iconAssetUri == null) this.setNotificationIcon(e.style.icon);
    else {
      let t = this._window?.findChildByTag("notification_icon_static");
      if (t != null) {
        t.assetUri = e.style.iconAssetUri;
      }
    }
    this._item = e;
    this.reposition();
    this.startFadeIn();
  }
  setNotificationText(e) {
    let t = this._window?.findChildByTag("notification_text");
    if (!(t == null || this._window == null)) {
      if (this._viewConfig.hasKey("height")) {
        this._window.height = 0;
        t.text = e;
        t.height = t.textHeight + this._resizeMargin;
        if (this._window.height < this._initialHeight) {
          this._window.height = this._initialHeight;
        }
      } else {
        t.text = e;
      }
    }
  }
  setNotificationIcon(e) {
    let t = this._window?.findChildByTag("notification_icon");
    if (t == null) return;
    if (e == null) {
      t.bitmap = null;
      return;
    }
    let r;
    if (e.width < t.width && e.height < t.height) {
      r = new BitmapData(t.width, t.height, true, 0);
      let a = (t.width - e.width) / 2;
      let s = (t.height - e.height) / 2;
      r.copyPixels(e, e.rect, new FlashPoint(a, s));
    } else if (e.width < e.height) {
      r = new BitmapData(e.height, e.height, true, 0);
      let a = (e.height - e.width) / 2;
      r.copyPixels(e, e.rect, new FlashPoint(a, 0));
    } else if (e.width > e.height) {
      r = new BitmapData(e.width, e.width, true, 0);
      let a = (e.width - e.height) / 2;
      r.copyPixels(e, e.rect, new FlashPoint(0, a));
    } else {
      r = new BitmapData(e.width, e.height);
      r.copyPixels(e, e.rect, new FlashPoint(0, 0));
    }
    t.bitmap = r;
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
  onWindowEvent = __name((e, t) => {
    if (e == null) return;
    let r = e.target;
    if (e.type === WindowMouseEvent.CLICK && r?.tags.indexOf("slide_notification_away") !== -1) {
      if (!this.staysVisible) {
        this.startSwipeOut();
      }
      return;
    }
    if (e.type === WindowMouseEvent.OVER) {
      this._hovering = true;
    } else {
      if (e.type === WindowMouseEvent.OUT) {
        this._hovering = false;
      } else {
        if (e.type === WindowMouseEvent.CLICK && this._item != null) {
          this._item.ExecuteUiLinks();
          if (!this.staysVisible) {
            this.startFadeOut();
          }
        }
      }
    }
  }, "onWindowEvent");
  onRoomViewResized = __name((e) => {
    this.reposition();
  }, "onRoomViewResized");
  adjustBlend(e) {
    this._blend = Math.min(1, Math.max(0, e));
    if (this._window != null) {
      this._window.blend = this._blend;
    }
  }
  adjustSwipeOut(e) {
    if (this._window != null) {
      this._window.x = this._swipeStartX + e * Number(this._viewConfig.getValue("distance_swipe_out") ?? 0);
    }
  }
  animatePosition(e) {
    if (this._window == null || this._margin === this._targetMargin) return;
    let t = this._targetMargin - this._margin;
    let r = e / HabboNotificationItemView.MOVE_DURATION_MS;
    if (r > 1) {
      r = 1;
    }
    let a = 1 - (1 - r) * (1 - r);
    let s = Math.round(t * a);
    if (s === 0) {
      s = t > 0 ? 1 : -1;
    }
    if (Math.abs(s) >= Math.abs(t)) {
      this._margin = this._targetMargin;
    } else {
      this._margin += s;
    }
    this._window.y = this._margin;
  }
};
