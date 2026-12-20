var MeMenuMainView = class MeMenuMainView {
  static {
    __name(this, "MeMenuMainView");
  }
  static VIEW_ELEMENT_TYPE_MINI_MAIL = "minimail";
  _widget = null;
  _window = null;
  _icons = new Map();
  _perkAllowancesMessageEvent = null;
  _config;
  constructor(config) {
    this._config = config;
  }
  init(widget, t) {
    this._icons = new Map([
      ["rooms_icon", ["gohome_white", "gohome_color"]],
      ["dance_icon", ["dance_white", "dance_color"]],
      ["clothes_icon", ["clothes_white", "clothes_color"]],
      ["effects_icon", ["effects_white", "effects_color"]],
      ["badges_icon", ["badges_white", "badges_color"]],
      ["wave_icon", ["wave_white", "wave_color"]],
      ["hc_icon", ["_white", "_color"]],
      ["settings_icon", ["settings_white", "settings_color"]],
      ["credits_icon", ["credits_white", "credits_color"]],
      ["minimail_icon", ["minimail_white", "minimail_color"]],
      ["profile_icon", ["profile_white", "profile_color"]],
      ["achievements_icon", ["achievements_white", "achievements_color"]],
      ["talents_icon", ["compass_white", "compass_color"]],
      ["guide_icon", ["lighthouse_white", "lighthouse_color"]],
    ]);
    this._widget = widget;
    this._perkAllowancesMessageEvent = new PerkAllowancesMessageEvent(this.onPerkAllowances);
    this._widget.handler.container?.connection?.addMessageEvent(this._perkAllowancesMessageEvent);
    this.createWindow(t);
  }
  dispose() {
    if (this._perkAllowancesMessageEvent != null) {
      this._widget?.handler.container?.connection?.removeMessageEvent(this._perkAllowancesMessageEvent);
      this._perkAllowancesMessageEvent = null;
    }
    this._widget = null;
    this._window?.dispose();
    this._window = null;
  }
  get window() {
    return this._window;
  }
  setIconAssets(e, t, r = null, a = null) {
    let s = this._icons.get(e);
    if (s != null) {
      if (r != null) {
        s[0] = r;
      }
      if (a != null) {
        s[1] = a;
      }
      this.setElementImage(e, r ?? s[0]);
    }
  }
  updateUnseenItemCount(e, t) {
    switch (e) {
      case MeMenuMainView.VIEW_ELEMENT_TYPE_MINI_MAIL:
        this.updateUnseenCounter("minimail", this._widget?.unreadMiniMailMessageCount ?? 0);
        break;
    }
  }
  createWindow(e) {
    if (this._widget == null) return;
    let t = "memenu_main";
    let r = false;
    if (this._widget.config?.getBoolean("simple.memenu.enabled") ?? false) {
      t += "_simple";
      r = true;
    }
    let assetByName = this._widget.assets?.getAssetByName(t);
    if (assetByName != null) {
      this._window = this._widget.windowManager?.buildFromXML(assetByName.content);
    }
    if (this._window == null) throw new Error("Failed to construct me menu main window from XML!");
    this._window.name = e;
    if (!(this._widget.config?.getBoolean("talent.track.enabled") ?? false) && r) {
      let childByName = this._window.findChildByName("guide");
      let childByName2 = this._window.findChildByName("talents");
      if (childByName != null && childByName2 != null) {
        childByName.rectangle = childByName2.rectangle.clone();
        childByName2.visible = false;
      }
    }
    if (this._widget.config?.getBoolean("guides.enabled") ?? false) {
      this.setGuideToolVisibility(
        this._widget.handler.container?.sessionDataManager?.isPerkAllowed(PerkEnum.USE_GUIDE_TOOL) ?? false,
      );
    }
    for (let [s, o] of this._icons.entries()) {
      let d = o[0];
      let c = 1;
      switch (s) {
        case "dance_icon":
        case "wave_icon":
          if (this._widget.hasEffectOn) {
            c = 0.5;
          }
          break;
        case "effects_icon":
          if (this._widget.isAvatarDancing) {
            c = 0.5;
          }
          break;
        case "hc_icon":
          d = `${this.getClubAssetNameBase() ?? ""}${d}`;
          if (!this._widget.isHabboClubActive)
            this.setElementText("hc_text", this._widget.localizations?.getLocalization("widget.memenu.hc.join") ?? "");
          else {
            let f = this._widget.habboClubLevel === HabboClubLevelEnum.VIP ? "widget.memenu.vip" : "widget.memenu.hc";
            if (this._widget.habboClubPeriods > 0) {
              f += ".long";
            }
            this._widget.localizations?.registerParameter(f, "days", String(this._widget.habboClubDays));
            this._widget.localizations?.registerParameter(f, "months", String(this._widget.habboClubPeriods));
            this.setElementText("hc_text", this._widget.localizations?.getLocalization(f) ?? "");
          }
          break;
        case "minimail_icon":
          if (!this._widget.isMinimailEnabled) c = 0.5;
          else {
            let unreadMiniMailMessageCount = this._widget.unreadMiniMailMessageCount;
            if (unreadMiniMailMessageCount === -1 || unreadMiniMailMessageCount > 0) {
              this.updateUnseenCounter("minimail", unreadMiniMailMessageCount);
            }
          }
          break;
      }
      this.setElementImage(s, d, c);
    }
    for (let i = 0; i < this._window.numChildren; i++) {
      let o = this._window.getChildAt(i);
      o?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
      o?.addEventListener(WindowMouseEvent.OVER, this.onMouseOverOrOut);
      o?.addEventListener(WindowMouseEvent.OUT, this.onMouseOverOrOut);
    }
  }
  updateUnseenCounter(e, t) {
    let childByName = this._window?.findChildByName(e);
    if (childByName == null) return;
    let a = childByName.findChildByName("unseen_counter");
    if (t === 0) {
      if (a != null) {
        childByName.removeChild(a);
        childByName.invalidate();
      }
      return;
    }
    if (a == null) {
      a = this._widget?.windowManager?.createUnseenItemCounter() ?? null;
      if (a == null) return;
      a.name = "unseen_counter";
      childByName.addChild(a);
    }
    let childByName2 = a.findChildByName(CounterElementEnum.VALUE_ELEMENT_NAME);
    if (childByName2 != null) {
      childByName2.text = t > 0 ? t.toString() : " ";
    }
    a.x = childByName.width - a.width - 5;
    a.y = 5;
  }
  getClubAssetNameBase() {
    switch (this._widget?.habboClubLevel) {
      case HabboClubLevelEnum.NO_CLUB:
      case HabboClubLevelEnum.CLUB:
        return "club";
      case HabboClubLevelEnum.VIP:
        return "vip";
      default:
        return null;
    }
  }
  setElementImage(e, t, r = 1) {
    let childByName = this._window?.findChildByName(e);
    let o = this._widget?.assets?.getAssetByName(t)?.content?.clone() ?? null;
    if (childByName == null || o == null) return;
    childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 0);
    let d = Math.floor((childByName.width - o.width) / 2);
    let c = Math.floor((childByName.height - o.height) / 2);
    childByName.bitmap.copyPixels(o, o.rect, new FlashPoint(d, c));
    childByName.blend = r;
  }
  setElementText(e, t) {
    let childByName = this._window?.findChildByName(e);
    if (childByName != null) {
      childByName.text = t;
    }
  }
  onButtonClicked = __name((e) => {
    let name = e.target?.name ?? "";
    switch (name) {
      case "dance":
        if (this._widget?.hasEffectOn) return;
        this._widget?.changeView(MeMenuWidget.DANCE_MOVES_VIEW);
        break;
      case "wave":
      case "blow": {
        if (this._widget?.hasEffectOn) return;
        if (this._widget?.isAvatarDancing) {
          this._widget.messageListener?.processWidgetMessage(
            new RoomWidgetDanceMessage(RoomWidgetDanceMessage.NORMAL_STYLE),
          );
          this._widget.isAvatarDancing = false;
        }
        let a = AvatarExpressionEnum.WAVE;
        if (name === "blow") {
          a = AvatarExpressionEnum.BLOW;
        }
        this._widget?.messageListener?.processWidgetMessage(new RoomWidgetAvatarExpressionMessage(a));
        this._widget?.hide();
        break;
      }
      case "effects":
        if (this._widget?.isAvatarDancing) return;
        this._widget?.messageListener?.processWidgetMessage(
          new RoomWidgetRequestWidgetMessage(RoomWidgetRequestWidgetMessage.REQUEST_EFFECTS),
        );
        this._widget?.hide();
        break;
      case "rooms":
        this._widget?.messageListener?.processWidgetMessage(new RoomWidgetShowOwnRoomsMessage());
        this._widget?.hide();
        break;
      case "badges":
        this._widget?.messageListener?.processWidgetMessage(
          new RoomWidgetOpenInventoryMessage(RoomWidgetOpenInventoryMessage.INVENTORY_BADGES),
        );
        this._widget?.hide();
        break;
      case "clothes":
        this._widget?.messageListener?.processWidgetMessage(
          new RoomWidgetAvatarEditorMessage(RoomWidgetAvatarEditorMessage.WIDGET_MESSAGE_OPEN_AVATAR_EDITOR),
        );
        this._widget?.hide();
        break;
      case "hc":
        this._widget?.messageListener?.processWidgetMessage(
          new RoomWidgetOpenCatalogMessage(RoomWidgetOpenCatalogMessage.CATALOG_CLUB),
        );
        this._widget?.hide();
        break;
      case "settings":
        this._widget?.changeView(MeMenuWidget.SETTINGS_VIEW);
        break;
      case "minimail":
        if (this._widget?.isMinimailEnabled) {
          HabboWebTools.openMinimail("#mail/inbox/");
          this._widget.hide();
        }
        break;
      case "credits":
        HabboWebTools.openWebPageAndMinimizeClient(this._config?.getProperty("web.shop.relativeUrl") ?? "");
        this._widget?.hide();
        break;
      case "profile":
        this._widget?.messageListener?.processWidgetMessage(
          new RoomWidgetOpenProfileMessage(
            RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE,
            this._widget.userId,
            "me_menu",
          ),
        );
        this._widget?.hide();
        break;
      case "achievements":
        this._widget?.handler.container?.questEngine?.showAchievements();
        this._widget?.hide();
        break;
      case "guide":
        this._widget?.handler.container?.toolbar?.toggleWindowVisibility("GUIDE");
        this._widget?.hide();
        break;
      case "talents": {
        let currentTalentTrack = this._widget?.handler.container?.sessionDataManager?.currentTalentTrack ?? "";
        this._widget?.handler.container?.habboTracking?.trackTalentTrackOpen(currentTalentTrack, "memenu");
        this._widget?.handler.container?.connection?.send(new GetTalentTrackMessageComposer(currentTalentTrack));
        break;
      }
      default:
        break;
    }
    this._widget?.handler.container?.habboTracking?.trackEventLog("MeMenu", "click", name);
  }, "onButtonClicked");
  onAlertClicked(unknownICoreWindowUtils1, windowEvent) {
    unknownICoreWindowUtils1.dispose();
  }
  onMouseOverOrOut = __name((e) => {
    let name = e.target?.name ?? "";
    let a = "";
    let s = e.type === WindowMouseEvent.OVER ? 1 : 0;
    switch (name) {
      case "dance":
      case "wave":
        if (this._widget?.hasEffectOn) return;
        break;
      case "minimail":
        if (!this._widget?.isMinimailEnabled) return;
        break;
      case "effects":
        if (this._widget?.isAvatarDancing) return;
        break;
      case "hc":
        a = this.getClubAssetNameBase() ?? "";
        break;
    }
    let o = `${name}_icon`;
    let d = this._icons.get(o);
    if (d != null) {
      this.setElementImage(o, `${a}${d[s]}`);
    }
  }, "onMouseOverOrOut");
  onPerkAllowances = __name((e) => {
    let t = ClassUtils.getParserAs(e, PerkAllowancesMessageParser);
    if (t != null) {
      this.setGuideToolVisibility(t.isPerkAllowed(PerkEnum.USE_GUIDE_TOOL));
    }
  }, "onPerkAllowances");
  setGuideToolVisibility(e) {
    if (this._window == null || this._widget == null) return;
    let childByName = this._window.findChildByName("guide");
    let childByName2 = this._window.findChildByName("achievements");
    if (childByName != null) {
      childByName.visible = e;
      this._window.height = e ? childByName.bottom : (childByName2?.bottom ?? this._window.height);
      this._widget.updateSize();
    }
  }
};
