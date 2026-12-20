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
  open(e = "") {
    if (this._window != null) return;
    switch (e) {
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
  buildWindow(e) {
    let content = this.assets?.getAssetByName(e)?.content;
    if (content != null) {
      this._window = this.windowManager?.buildFromXML(content);
    }
  }
  setVipRequiredSpecificLocalization(e) {
    let childByName = this._window?.findChildByName("title");
    let childByName2 = this._window?.findChildByName("bodytext");
    if (childByName != null) {
      childByName.caption = "${" + e + ".viprequired.title}";
    }
    if (childByName2 != null) {
      childByName2.caption = "${" + e + ".viprequired.bodytext}";
    }
  }
  setText(e) {
    let t = "respect.giving.failed.no." + e;
    let r = this._notificationHandler.container?.localization?.getLocalization(t) ?? "";
    let property = this._notificationHandler.container?.config?.getProperty("respect.talent.show.min.audience") ?? null;
    if (property != null) {
      r = r.replace("%users%", property);
    }
    let childByName = this._window?.findChildByName("body_txt");
    if (childByName != null) {
      childByName.caption = r;
    }
  }
  setBitmapUrl(e) {
    let childByName = this._window?.content?.getChildByName("respectFailedNotificationBitmap");
    if (childByName != null) {
      childByName.assetUri = "${image.library.url}notifications/habbo_talent_show_" + e + ".png";
    }
  }
  close() {
    if (this._window != null) {
      this._window.dispose();
      this._window = null;
    }
  }
  eventProc = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || t == null)) {
      switch (t.name) {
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
      if (t.tags.indexOf("close") !== -1) {
        this.close();
      }
    }
  }, "eventProc");
  openVipBenefits(e) {
    e?.showVipBenefits();
  }
  openCostumes() {
    let avatarEffects = this._notificationHandler.container?.inventory?.getAvatarEffects() ?? [];
    let t = false;
    for (let a of avatarEffects)
      if (a.subType === AvatarEffectSubTypeEnum.COSTUME) {
        t = true;
        break;
      }
    let avatarEditor = this._notificationHandler.container?.avatarEditor ?? null;
    if (t) {
      this.openCostumeEditor(avatarEditor);
    } else {
      this._notificationHandler.container?.catalog?.openCatalogPage("costumes");
    }
  }
  openCostumeEditor(e) {
    if (e != null) {
      e.openEditor(
        AvatarEditorInstanceId.OWN_AVATAR_EDITOR,
        null,
        null,
        true,
        null,
        AvatarEditorFigureCategory.EFFECTS,
      );
      e.loadOwnAvatarInEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR);
    }
  }
};
