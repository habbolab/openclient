var GuildFurnitureContextMenuView = class extends FurnitureContextInfoView {
  constructor(unknownIHabboUiWidgetContextmenu1, groupsManager, windowManager) {
    super(unknownIHabboUiWidgetContextmenu1);
    this._groupsManager = groupsManager;
    this._windowManager = windowManager;
    this._fadeAfterDelay = false;
  }
  static {
    __name(this, "GuildFurnitureContextMenuView");
  }
  _guildId = -1;
  _guildHomeRoomId = -1;
  _userIsMember = false;
  _guildHasReadableForum = false;
  dispose() {
    this._groupsManager = null;
    this._windowManager = null;
    super.dispose();
  }
  updateWindow() {
    if (this._widget?.assets == null || this._widget.windowManager == null) return;
    if (this.constructor._isMinimized) {
      this.activeView = this.getMinimizedView();
      return;
    }
    if (this._window == null) {
      let content = this._widget.assets.getAssetByName("guild_furni_menu")?.content ?? null;
      if (
        content == null ||
        ((this._window = this._widget.windowManager.buildFromXML(content, 0)), this._window == null)
      )
        return;
      this._window.addEventListener(WindowMouseEvent.OVER, this.onMouseHoverEvent);
      this._window.addEventListener(WindowMouseEvent.OUT, this.onMouseHoverEvent);
      this._window.findChildByName("minimize")?.addEventListener(WindowMouseEvent.CLICK, this.onMinimize);
      this._window.findChildByName("minimize")?.addEventListener(WindowMouseEvent.OVER, this.onMinimizeHover);
      this._window.findChildByName("minimize")?.addEventListener(WindowMouseEvent.OUT, this.onMinimizeHover);
    }
    this._buttons = this._window.findChildByName("buttons");
    if (this._buttons != null) {
      this._buttons.procedure = this.buttonEventProcBound;
    }
    let profileLink = this._window.findChildByName("profile_link");
    if (profileLink != null) {
      profileLink.procedure = this.buttonEventProcBound;
      profileLink.toolTipCaption =
        this.widget?.localizations?.getLocalization("infostand.profile.link.tooltip", "Click to view profile") ??
        "Click to view profile";
      profileLink.toolTipDelay = 100;
    }
    this._window.findChildByName("name").caption = this._title;
    this._window.visible = false;
    this.activeView = this._window;
    this.updateButtons();
    this._isMouseOver = false;
  }
  updateButtons() {
    if (!(this._window == null || this._buttons == null)) {
      this._buttons.autoArrangeItems = false;
      this.showButton("join", !this._userIsMember, true);
      this.showButton("open_forum", this._guildHasReadableForum, true);
      this._buttons.autoArrangeItems = true;
      this._buttons.visible = true;
    }
  }
  buttonEventProc(windowEvent, windowModel) {
    if (this.disposed || this._window?.disposed !== false) return;
    let shouldRemoveView = false;
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      if (windowModel.name === "button")
        switch (windowModel.parent?.name) {
          case "join":
            this.widget?.handler.sendJoinToGroupMessage(this._guildId);
            this.showButton("join", !this._userIsMember, false);
            break;
          case "home_room":
            this.widget?.handler.sendGoToHomeRoomMessage(this._guildHomeRoomId);
            break;
          case "open_forum": {
            this.widget?.roomEngine?.context?.createLinkEvent?.(`groupforum/${this._guildId}`);
            break;
          }
        }
      if (windowModel.name === "profile_link") {
        this._groupsManager?.openGroupInfo(this._guildId);
      }
      shouldRemoveView = true;
    } else super.buttonEventProc(windowEvent, windowModel);
    if (shouldRemoveView) {
      this._widget?.removeView(this, false);
    }
  }
  get widget() {
    return this._widget;
  }
};
