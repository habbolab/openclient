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
  init(widget, windowName) {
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
    this.createWindow(windowName);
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
  setIconAssets(elementName, t, normalAssetName = null, hoverAssetName = null) {
    let assetNames = this._icons.get(elementName);
    if (assetNames != null) {
      if (normalAssetName != null) {
        assetNames[0] = normalAssetName;
      }
      if (hoverAssetName != null) {
        assetNames[1] = hoverAssetName;
      }
      this.setElementImage(elementName, normalAssetName ?? assetNames[0]);
    }
  }
  updateUnseenItemCount(e, t) {
    switch (e) {
      case MeMenuMainView.VIEW_ELEMENT_TYPE_MINI_MAIL:
        this.updateUnseenCounter("minimail", this._widget?.unreadMiniMailMessageCount ?? 0);
        break;
    }
  }
  createWindow(windowName) {
    if (this._widget == null) return;
    let assetName = "memenu_main";
    let isSimple = false;
    if (this._widget.config?.getBoolean("simple.memenu.enabled") ?? false) {
      assetName += "_simple";
      isSimple = true;
    }
    let assetByName = this._widget.assets?.getAssetByName(assetName);
    if (assetByName != null) {
      this._window = this._widget.windowManager?.buildFromXML(assetByName.content);
    }
    if (this._window == null) throw new Error("Failed to construct me menu main window from XML!");
    this._window.name = windowName;
    if (!(this._widget.config?.getBoolean("talent.track.enabled") ?? false) && isSimple) {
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
    for (let [iconName, o] of this._icons.entries()) {
      let imageAssetName = o[0];
      let blend = 1;
      switch (iconName) {
        case "dance_icon":
        case "wave_icon":
          if (this._widget.hasEffectOn) {
            blend = 0.5;
          }
          break;
        case "effects_icon":
          if (this._widget.isAvatarDancing) {
            blend = 0.5;
          }
          break;
        case "hc_icon":
          imageAssetName = `${this.getClubAssetNameBase() ?? ""}${imageAssetName}`;
          if (!this._widget.isHabboClubActive)
            this.setElementText("hc_text", this._widget.localizations?.getLocalization("widget.memenu.hc.join") ?? "");
          else {
            let localizationKey =
              this._widget.habboClubLevel === HabboClubLevelEnum.VIP ? "widget.memenu.vip" : "widget.memenu.hc";
            if (this._widget.habboClubPeriods > 0) {
              localizationKey += ".long";
            }
            this._widget.localizations?.registerParameter(localizationKey, "days", String(this._widget.habboClubDays));
            this._widget.localizations?.registerParameter(
              localizationKey,
              "months",
              String(this._widget.habboClubPeriods),
            );
            this.setElementText("hc_text", this._widget.localizations?.getLocalization(localizationKey) ?? "");
          }
          break;
        case "minimail_icon":
          if (!this._widget.isMinimailEnabled) blend = 0.5;
          else {
            let unreadMiniMailMessageCount = this._widget.unreadMiniMailMessageCount;
            if (unreadMiniMailMessageCount === -1 || unreadMiniMailMessageCount > 0) {
              this.updateUnseenCounter("minimail", unreadMiniMailMessageCount);
            }
          }
          break;
      }
      this.setElementImage(iconName, imageAssetName, blend);
    }
    for (let i = 0; i < this._window.numChildren; i++) {
      let o = this._window.getChildAt(i);
      o?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
      o?.addEventListener(WindowMouseEvent.OVER, this.onMouseOverOrOut);
      o?.addEventListener(WindowMouseEvent.OUT, this.onMouseOverOrOut);
    }
  }
  updateUnseenCounter(elementName, count) {
    let childByName = this._window?.findChildByName(elementName);
    if (childByName == null) return;
    let counter = childByName.findChildByName("unseen_counter");
    if (count === 0) {
      if (counter != null) {
        childByName.removeChild(counter);
        childByName.invalidate();
      }
      return;
    }
    if (counter == null) {
      counter = this._widget?.windowManager?.createUnseenItemCounter() ?? null;
      if (counter == null) return;
      counter.name = "unseen_counter";
      childByName.addChild(counter);
    }
    let childByName2 = counter.findChildByName(CounterElementEnum.VALUE_ELEMENT_NAME);
    if (childByName2 != null) {
      childByName2.text = count > 0 ? count.toString() : " ";
    }
    counter.x = childByName.width - counter.width - 5;
    counter.y = 5;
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
  setElementImage(elementName, assetName, blend = 1) {
    let childByName = this._window?.findChildByName(elementName);
    let image = this._widget?.assets?.getAssetByName(assetName)?.content?.clone() ?? null;
    if (childByName == null || image == null) return;
    childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 0);
    let x = Math.floor((childByName.width - image.width) / 2);
    let y = Math.floor((childByName.height - image.height) / 2);
    childByName.bitmap.copyPixels(image, image.rect, new FlashPoint(x, y));
    childByName.blend = blend;
  }
  setElementText(elementName, text) {
    let childByName = this._window?.findChildByName(elementName);
    if (childByName != null) {
      childByName.text = text;
    }
  }
  onButtonClicked = __name((event) => {
    let name = event.target?.name ?? "";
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
        let expression = AvatarExpressionEnum.WAVE;
        if (name === "blow") {
          expression = AvatarExpressionEnum.BLOW;
        }
        this._widget?.messageListener?.processWidgetMessage(new RoomWidgetAvatarExpressionMessage(expression));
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
  onMouseOverOrOut = __name((event) => {
    let name = event.target?.name ?? "";
    let assetPrefix = "";
    let stateIndex = event.type === WindowMouseEvent.OVER ? 1 : 0;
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
        assetPrefix = this.getClubAssetNameBase() ?? "";
        break;
    }
    let iconName = `${name}_icon`;
    let assetNames = this._icons.get(iconName);
    if (assetNames != null) {
      this.setElementImage(iconName, `${assetPrefix}${assetNames[stateIndex]}`);
    }
  }, "onMouseOverOrOut");
  onPerkAllowances = __name((event) => {
    let parser = ClassUtils.getParserAs(event, PerkAllowancesMessageParser);
    if (parser != null) {
      this.setGuideToolVisibility(parser.isPerkAllowed(PerkEnum.USE_GUIDE_TOOL));
    }
  }, "onPerkAllowances");
  setGuideToolVisibility(visible) {
    if (this._window == null || this._widget == null) return;
    let childByName = this._window.findChildByName("guide");
    let childByName2 = this._window.findChildByName("achievements");
    if (childByName != null) {
      childByName.visible = visible;
      this._window.height = visible ? childByName.bottom : (childByName2?.bottom ?? this._window.height);
      this._widget.updateSize();
    }
  }
};
