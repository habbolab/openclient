var MeMenuNewController = class MeMenuNewController extends AbstractSubMenuController {
  static {
    __name(this, "MeMenuNewController");
  }
  static USE_GUIDE_TOOL = "USE_GUIDE_TOOL";
  _iconLoader;
  _settingsMenuView = null;
  constructor(toolbar, bottomBarLeft) {
    super(toolbar, bottomBarLeft, "me_menu_new_view_xml", HabboToolbarIconEnum.MEMENU);
    if (!toolbar.getBoolean("guides.enabled")) {
      this.setGuideToolVisibility(false);
    }
    if (!toolbar.getBoolean("classic.collectibles.hub.enabled") || !toolbar.getBoolean("collectibles.hub.enabled")) {
      this.setCollectiblesVisibility(false);
    }
    this.setMinimailVisibility(false);
    this._iconLoader = new MeMenuNewIconLoader(toolbar);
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
        let childByName = this.window.findChildByName("talents");
        if (childByName != null) {
          childByName.visible = false;
        }
      }
      if (this.toolbar.getBoolean("guides.enabled")) {
        let e = this.toolbar.sessionDataManager?.isPerkAllowed(MeMenuNewController.USE_GUIDE_TOOL) ?? false;
        this.setGuideToolVisibility(e);
      }
    }
    this.reposition();
  }
  onSubMenuItemClick(event) {
    switch (event) {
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
    let childByName = this.window.findChildByName("guide");
    if (childByName == null) return;
    childByName.visible = e;
    let childByName2 = this.window.findChildByName("profile");
    this.window.height = e ? childByName.bottom + 5 : (childByName2?.bottom ?? this.window.height) + 5;
  }
  setCollectiblesVisibility(e) {
    let childByName = this.window.findChildByName("collectibles");
    if (childByName != null) {
      childByName.visible = e;
    }
  }
  setMinimailVisibility(e) {
    let childByName = this.window.findChildByName("minimail");
    if (childByName != null) {
      childByName.visible = e;
    }
  }
};
