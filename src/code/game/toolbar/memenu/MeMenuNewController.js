var MeMenuNewController = class MeMenuNewController extends AbstractSubMenuController {
  static {
    __name(this, "MeMenuNewController");
  }
  static USE_GUIDE_TOOL = "USE_GUIDE_TOOL";
  _iconLoader;
  _settingsMenuView = null;
  constructor(e, t) {
    super(e, t, "me_menu_new_view_xml", HabboToolbarIconEnum.MEMENU);
    if (!e.getBoolean("guides.enabled")) {
      this.setGuideToolVisibility(false);
    }
    if (!e.getBoolean("classic.collectibles.hub.enabled") || !e.getBoolean("collectibles.hub.enabled")) {
      this.setCollectiblesVisibility(false);
    }
    this.setMinimailVisibility(false);
    this._iconLoader = new MeMenuNewIconLoader(e);
  }
  dispose() {
    if (!this.disposed) {
      this._settingsMenuView?.dispose();
      this._settingsMenuView = null;
      this._iconLoader?.dispose();
      this._iconLoader = null;
      super.dispose();
    }
  }
  set unseenMinimailsCount(e) {
    this.setUnseenItemCount("minimail", e);
  }
  set _ra190b485157f6d(e) {
    this.setUnseenItemCount("groups", e);
  }
  set unseenForumsCount(e) {
    this.setUnseenItemCount("forums", e);
  }
  toggleVisibility() {
    super.toggleVisibility();
    this._settingsMenuView?.dispose();
    this._settingsMenuView = null;
    if (this.window.visible) {
      if (!this.toolbar.getBoolean("talent.track.enabled")) {
        let e = this.window.findChildByName("talents");
        if (e != null) {
          e.visible = false;
        }
      }
      if (this.toolbar.getBoolean("guides.enabled")) {
        let e = this.toolbar.sessionDataManager?.isPerkAllowed(MeMenuNewController.USE_GUIDE_TOOL) ?? false;
        this.setGuideToolVisibility(e);
      }
    }
    this.reposition();
  }
  onSubMenuItemClick(e) {
    switch (e) {
      case "profile":
        this.toolbar.connection?.send(
          new GetExtendedProfileMessageComposer(this.toolbar.sessionDataManager?.userId ?? 0),
        );
        break;
      case "minimail":
        HabboWebTools.openMinimail("#mail/inbox/");
        break;
      case "rooms":
        this.toolbar.navigator?.showOwnRooms();
        break;
      case "talents":
        this.toolbar.connection?.send(
          new GetTalentTrackMessageComposer(this.toolbar.sessionDataManager?.currentTalentTrack ?? ""),
        );
        break;
      case "achievements":
        this.toolbar.questEngine?.showAchievements();
        break;
      case "guide":
        this.toolbar.toggleWindowVisibility("GUIDE");
        break;
      case "clothes":
        this.toolbar.context.createLinkEvent("avatareditor/open");
        break;
      case "groups":
        this.toolbar.context.createLinkEvent("groups/open");
        break;
      case "forums":
        this.toolbar.context.createLinkEvent("groupforum/list/my");
        break;
      case "collectibles":
        this.toolbar.context.createLinkEvent("collectibles/open");
        break;
    }
  }
  onToolbarClick = __name((e) => {
    if (e.iconId === HabboToolbarIconEnum.MEMENU) {
      this.toggleVisibility();
    } else {
      this.window.visible = false;
    }
    if (e.iconId !== HabboToolbarIconEnum.MEMENU) {
      this._settingsMenuView?.dispose();
      this._settingsMenuView = null;
    }
  }, "onToolbarClick");
  setGuideToolVisibility(e) {
    let t = this.window.findChildByName("guide");
    if (t == null) return;
    t.visible = e;
    let r = this.window.findChildByName("profile");
    this.window.height = e ? t.bottom + 5 : (r?.bottom ?? this.window.height) + 5;
  }
  setCollectiblesVisibility(e) {
    let t = this.window.findChildByName("collectibles");
    if (t != null) {
      t.visible = e;
    }
  }
  setMinimailVisibility(e) {
    let t = this.window.findChildByName("minimail");
    if (t != null) {
      t.visible = e;
    }
  }
};
