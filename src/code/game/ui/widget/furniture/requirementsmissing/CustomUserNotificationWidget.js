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
  constructor(e, t, r = null) {
    super(e, t, r);
    this._notificationHandler = e;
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
    let t = this._window;
    if (t != null) {
      t.center();
      t.procedure = this.eventProc;
    }
  }
  buildWindow(e) {
    let r = this.assets?.getAssetByName(e)?.content;
    if (r != null) {
      this._window = this.windowManager?.buildFromXML(r);
    }
  }
  setVipRequiredSpecificLocalization(e) {
    let t = this._window?.findChildByName("title");
    let r = this._window?.findChildByName("bodytext");
    if (t != null) {
      t.caption = "${" + e + ".viprequired.title}";
    }
    if (r != null) {
      r.caption = "${" + e + ".viprequired.bodytext}";
    }
  }
  setText(e) {
    let t = "respect.giving.failed.no." + e;
    let r = this._notificationHandler.container?.localization?.getLocalization(t) ?? "";
    let a = this._notificationHandler.container?.config?.getProperty("respect.talent.show.min.audience") ?? null;
    if (a != null) {
      r = r.replace("%users%", a);
    }
    let s = this._window?.findChildByName("body_txt");
    if (s != null) {
      s.caption = r;
    }
  }
  setBitmapUrl(e) {
    let t = this._window?.content?.getChildByName("respectFailedNotificationBitmap");
    if (t != null) {
      t.assetUri = "${image.library.url}notifications/habbo_talent_show_" + e + ".png";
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
    let e = this._notificationHandler.container?.inventory?.getAvatarEffects() ?? [];
    let t = false;
    for (let a of e)
      if (a.subType === AvatarEffectSubTypeEnum.COSTUME) {
        t = true;
        break;
      }
    let r = this._notificationHandler.container?.avatarEditor ?? null;
    if (t) {
      this.openCostumeEditor(r);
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
