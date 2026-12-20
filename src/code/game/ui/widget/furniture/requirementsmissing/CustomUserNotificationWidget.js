var CustomUserNotificationWidget = class CustomUserNotificationWidget extends RoomWidgetBase {
  static {
    __name(this, "CustomUserNotificationWidget");
  }
  static TYPE_VIPHOPPER = "viphopper";
  static TYPE_VIPGATE = "vipgate";
  static TYPE_COSTUMEHOPPER = "costumehopper";
  static TYPE_RESPECT_VOTE_FAILED_NO_STAGE = "respectfailedstage";
  static TYPE_RESPECT_VOTE_FAILED_NO_AUDIENCE = "respectfailedaudience";
  _window = null;
  _notificationHandler;
  constructor(notificationHandler, windowManagerComponent, assetLibraryCollection = null) {
    super(notificationHandler, windowManagerComponent, assetLibraryCollection);
    this._notificationHandler = notificationHandler;
    this._notificationHandler.widget = this;
  }
  dispose() {
    this.close();
    super.dispose();
  }
  open(type = "") {
    if (this._window != null) return;
    switch (type) {
      case CustomUserNotificationWidget.TYPE_VIPHOPPER:
        this.buildWindow("viprequired_xml");
        this.setVipRequiredSpecificLocalization("viphopper");
        break;
      case CustomUserNotificationWidget.TYPE_VIPGATE:
        this.buildWindow("viprequired_xml");
        this.setVipRequiredSpecificLocalization("gate");
        break;
      case CustomUserNotificationWidget.TYPE_COSTUMEHOPPER:
        this.buildWindow("costumehopper_costumerequired_xml");
        break;
      case CustomUserNotificationWidget.TYPE_RESPECT_VOTE_FAILED_NO_STAGE:
        this.buildWindow("respect_giving_failed_notification_xml");
        this.setText("stage");
        this.setBitmapUrl("stage");
        break;
      case CustomUserNotificationWidget.TYPE_RESPECT_VOTE_FAILED_NO_AUDIENCE:
        this.buildWindow("respect_giving_failed_notification_xml");
        this.setText("audience");
        this.setBitmapUrl("audience");
        break;
    }
    let window = this._window;
    if (window != null) {
      window.center();
      window.procedure = this.eventProc;
    }
  }
  buildWindow(assetName) {
    let content = this.assets?.getAssetByName(assetName)?.content;
    if (content != null) {
      this._window = this.windowManager?.buildFromXML(content);
    }
  }
  setVipRequiredSpecificLocalization(localizationPrefix) {
    let title = this._window?.findChildByName("title");
    let bodytext = this._window?.findChildByName("bodytext");
    if (title != null) {
      title.caption = "${" + localizationPrefix + ".viprequired.title}";
    }
    if (bodytext != null) {
      bodytext.caption = "${" + localizationPrefix + ".viprequired.bodytext}";
    }
  }
  setText(reason) {
    let localizationKey = "respect.giving.failed.no." + reason;
    let text = this._notificationHandler.container?.localization?.getLocalization(localizationKey) ?? "";
    let property = this._notificationHandler.container?.config?.getProperty("respect.talent.show.min.audience") ?? null;
    if (property != null) {
      text = text.replace("%users%", property);
    }
    let bodyText = this._window?.findChildByName("body_txt");
    if (bodyText != null) {
      bodyText.caption = text;
    }
  }
  setBitmapUrl(reason) {
    let respectFailedNotificationBitmap = this._window?.content?.getChildByName("respectFailedNotificationBitmap");
    if (respectFailedNotificationBitmap != null) {
      respectFailedNotificationBitmap.assetUri =
        "${image.library.url}notifications/habbo_talent_show_" + reason + ".png";
    }
  }
  close() {
    if (this._window != null) {
      this._window.dispose();
      this._window = null;
    }
  }
  eventProc = __name((windowMouseEvent, target) => {
    if (!(windowMouseEvent.type !== WindowMouseEvent.CLICK || target == null)) {
      switch (target.name) {
        case "buy_vip":
          this._notificationHandler.container?.catalog?.openClubCenter();
          this.close();
          break;
        case "vip_benefits":
          this.openVipBenefits(this._notificationHandler.container?.catalog ?? null);
          break;
        case "buy_costumes":
          this.openCostumes();
          this.close();
          break;
        case "close":
          this.close();
          break;
      }
      if (target.tags.indexOf("close") !== -1) {
        this.close();
      }
    }
  }, "eventProc");
  openVipBenefits(catalog) {
    catalog?.showVipBenefits();
  }
  openCostumes() {
    let avatarEffects = this._notificationHandler.container?.inventory?.getAvatarEffects() ?? [];
    let hasCostume = false;
    for (let effect of avatarEffects)
      if (effect.subType === AvatarEffectSubTypeEnum.COSTUME) {
        hasCostume = true;
        break;
      }
    let avatarEditor = this._notificationHandler.container?.avatarEditor ?? null;
    if (hasCostume) {
      this.openCostumeEditor(avatarEditor);
    } else {
      this._notificationHandler.container?.catalog?.openCatalogPage("costumes");
    }
  }
  openCostumeEditor(avatarEditor) {
    if (avatarEditor != null) {
      avatarEditor.openEditor(
        AvatarEditorInstanceId.OWN_AVATAR_EDITOR,
        null,
        null,
        true,
        null,
        AvatarEditorFigureCategory.EFFECTS,
      );
      avatarEditor.loadOwnAvatarInEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR);
    }
  }
};
