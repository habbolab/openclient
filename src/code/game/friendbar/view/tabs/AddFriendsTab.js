var AddFriendsTab = class AddFriendsTab extends Tab {
  static {
    __name(this, "AddFriendsTab");
  }
  static ICON = "icon";
  static TEXT = "text";
  static HEADER = "header";
  static LABEL = "label";
  static BUTTON = "button";
  static ADD_FRIENDS_TAB_RESOURCE = "add_friends_tab_xml";
  static ICON_RESOURCE = "find_friends_icon_png";
  static _expandedTabHeight = -1;
  static DEFAULT_COLOR = 8374494;
  static EXPOSED_COLOR = 9560569;
  static POOL = [];
  static _windowPool = [];
  static allocate() {
    let tab = AddFriendsTab.POOL.length > 0 ? AddFriendsTab.POOL.pop() : new AddFriendsTab();
    tab._recycled = false;
    tab._window = tab.allocateEntityWindow();
    return tab;
  }
  allocateEntityWindow() {
    let entityWindow =
      AddFriendsTab._windowPool.pop() ??
      null ??
      Tab.WINDOWING.buildFromXML(Tab.ASSETS.getAssetByName(AddFriendsTab.ADD_FRIENDS_TAB_RESOURCE)?.content);
    if (entityWindow == null) return null;
    let header = entityWindow.findChildByName(AddFriendsTab.HEADER);
    entityWindow.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    entityWindow.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    entityWindow.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    header?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    header?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    header?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (AddFriendsTab._expandedTabHeight < 0) {
      AddFriendsTab._expandedTabHeight = entityWindow.height;
    }
    entityWindow.height = Tab.HEIGHT;
    let icon = entityWindow.findChildByName(AddFriendsTab.ICON);
    if (icon != null) {
      icon.disposesBitmap = false;
      icon.bitmap = Tab.ASSETS.getAssetByName(AddFriendsTab.ICON_RESOURCE)?.content;
    }
    entityWindow.findChildByName(AddFriendsTab.BUTTON)?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClick);
    let text = entityWindow.findChildByName(AddFriendsTab.TEXT);
    if (text != null) {
      text.visible = false;
    }
    return entityWindow;
  }
  select(animate) {
    if (!this.selected && this._window != null) {
      if (animate && Tab.MOTIONS_ENABLED && Motions.getMotionByTarget(this._window) == null) {
        Motions.runMotion(
          new Combo(
            new EaseOut(
              new ResizeTo(this._window, Tab._MOTION_TIME, this._window.width, AddFriendsTab._expandedTabHeight),
              Tab.MOTION_EASE_RATE,
            ),
            new EaseOut(
              new MoveBy(
                this._window,
                Tab._MOTION_TIME,
                this._window.x,
                -(AddFriendsTab._expandedTabHeight - Tab.HEIGHT),
              ),
              Tab.MOTION_EASE_RATE,
            ),
          ),
        );
      } else {
        this._window.height = AddFriendsTab._expandedTabHeight;
        this._window.y -= this._window.height - Tab.HEIGHT;
      }
      this._window.findChildByName(AddFriendsTab.TEXT)?.setParamFlag?.(0, true);
      let text = this._window.findChildByName(AddFriendsTab.TEXT);
      if (text != null) {
        text.visible = true;
      }
      super.select(animate);
    }
  }
  deselect(animate) {
    if (this.selected && this._window != null) {
      this._window.y = 0;
      this._window.height = Tab.HEIGHT;
      let text = this._window.findChildByName(AddFriendsTab.TEXT);
      if (text != null) {
        text.visible = false;
      }
      super.deselect(animate);
    }
  }
  recycle() {
    if (!this.disposed && !this._recycled) {
      if (this._window != null) {
        this.releaseEntityWindow(this._window);
        this._window = null;
      }
      this._recycled = true;
      AddFriendsTab.POOL.push(this);
    }
  }
  expose() {
    super.expose();
    let label = this._window?.findChildByTag(AddFriendsTab.LABEL);
    if (label != null) {
      label.underline = this.exposed;
    }
    if (this._window != null) {
      this._window.color = this.exposed ? AddFriendsTab.EXPOSED_COLOR : AddFriendsTab.DEFAULT_COLOR;
    }
  }
  conceal() {
    super.conceal();
    let label = this._window?.findChildByTag(AddFriendsTab.LABEL);
    if (label != null) {
      label.underline = this.exposed;
    }
    if (this._window != null) {
      this._window.color = this.exposed ? AddFriendsTab.EXPOSED_COLOR : AddFriendsTab.DEFAULT_COLOR;
    }
  }
  releaseEntityWindow(entityWindow) {
    if (entityWindow.disposed) return;
    entityWindow.procedure = null;
    entityWindow.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    entityWindow.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    entityWindow.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    let header = entityWindow.findChildByName(AddFriendsTab.HEADER);
    header?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    header?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    header?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    entityWindow.findChildByName(AddFriendsTab.BUTTON)?.removeEventListener(WindowMouseEvent.CLICK, this.onButtonClick);
    let text = entityWindow.findChildByName(AddFriendsTab.TEXT);
    if (text != null) {
      text.visible = false;
    }
    entityWindow.width = Tab.WIDTH;
    entityWindow.height = Tab.HEIGHT;
    if (!AddFriendsTab._windowPool.includes(entityWindow)) {
      AddFriendsTab._windowPool.push(entityWindow);
    }
  }
  onButtonClick = __name((event) => {
    if (!this.disposed && !this.recycled) {
      Tab.DATA.findNewFriends();
      this.deselect(true);
    }
  }, "onButtonClick");
};
