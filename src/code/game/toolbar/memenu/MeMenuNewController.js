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
  set unseenMinimailsCount(count) {
    this.setUnseenItemCount("minimail", count);
  }
  set unseenGroupInvitationsCount(count) {
    this.setUnseenItemCount("groups", count);
  }
  set unseenForumsCount(count) {
    this.setUnseenItemCount("forums", count);
  }
  toggleVisibility() {
    super.toggleVisibility();
    this._settingsMenuView?.dispose();
    this._settingsMenuView = null;
    if (this.window.visible) {
      if (!this.toolbar.getBoolean("talent.track.enabled")) {
        let talents = this.window.findChildByName("talents");
        if (talents != null) {
          talents.visible = false;
        }
      }
      if (this.toolbar.getBoolean("guides.enabled")) {
        let isGuideToolAllowed =
          this.toolbar.sessionDataManager?.isPerkAllowed(MeMenuNewController.USE_GUIDE_TOOL) ?? false;
        this.setGuideToolVisibility(isGuideToolAllowed);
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
  onToolbarClick = __name((event) => {
    if (event.iconId === HabboToolbarIconEnum.MEMENU) {
      this.toggleVisibility();
    } else {
      this.window.visible = false;
    }
    if (event.iconId !== HabboToolbarIconEnum.MEMENU) {
      this._settingsMenuView?.dispose();
      this._settingsMenuView = null;
    }
  }, "onToolbarClick");
  setGuideToolVisibility(visible) {
    let guide = this.window.findChildByName("guide");
    if (guide == null) return;
    guide.visible = visible;
    let profile = this.window.findChildByName("profile");
    this.window.height = visible ? guide.bottom + 5 : (profile?.bottom ?? this.window.height) + 5;
  }
  setCollectiblesVisibility(visible) {
    let collectibles = this.window.findChildByName("collectibles");
    if (collectibles != null) {
      collectibles.visible = visible;
    }
  }
  setMinimailVisibility(visible) {
    let minimail = this.window.findChildByName("minimail");
    if (minimail != null) {
      minimail.visible = visible;
    }
  }
};
