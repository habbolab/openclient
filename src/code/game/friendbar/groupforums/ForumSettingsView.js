var ForumSettingsView = class ForumSettingsView {
  static {
    __name(this, "ForumSettingsView");
  }
  static DISABLED_BLEND = 0.5;
  _controller;
  _mainView;
  _window;
  _readSelector;
  _postMessageSelector;
  _postThreadSelector;
  _moderateSelector;
  _forumData;
  _readPermissions = 0;
  _postMessagePermissions = 0;
  _postThreadPermissions = 0;
  _moderatePermissions = 0;
  constructor(e, t, r, a) {
    this._mainView = e;
    this._controller = this._mainView.controller;
    this._forumData = a;
    this._window = this._controller.windowManager.buildFromXML(
      this._controller.assets.getAssetByName("groupforum_forum_settings_xml")?.content,
    );
    this._window.x = t;
    let s = this._controller.windowManager.getDesktop(1)?.width ?? this._window.width;
    if (this._window.x + this._window.width > s) {
      this._window.x = s - this._window.width;
    }
    this._window.y = r;
    this.initControls();
  }
  focus(e) {
    if (this._forumData !== e) {
      this._forumData = e;
      this.initControls();
    }
    this._window.activate();
  }
  dispose() {
    this._controller.forumSettingsView = null;
    this._window.dispose();
  }
  initControls() {
    let e = GroupForumView.initTopAreaForForum(this._window, this._forumData);
    e.removeEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    e.addEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    let t = this._window.findChildByName("cancel_btn");
    t?.removeEventListener(WindowMouseEvent.CLICK, this.onCancelButtonClick);
    t?.addEventListener(WindowMouseEvent.CLICK, this.onCancelButtonClick);
    let r = this._window.findChildByName("header_button_close");
    r?.removeEventListener(WindowMouseEvent.CLICK, this.onCancelButtonClick);
    r?.addEventListener(WindowMouseEvent.CLICK, this.onCancelButtonClick);
    let a = this._window.findChildByName("ok_btn");
    a?.removeEventListener(WindowMouseEvent.CLICK, this.onPostButtonClick);
    a?.addEventListener(WindowMouseEvent.CLICK, this.onPostButtonClick);
    this._readSelector = this._window.findChildByName("read_selector");
    this._readSelector.addEventListener(WindowMouseEvent.OVER, this.onReadSelectorHover);
    this.addSelectorListeners(this._readSelector);
    this._postMessageSelector = this._window.findChildByName("post_message_selector");
    this._postMessageSelector.addEventListener(WindowMouseEvent.OVER, this.onPostMessageSelectorHover);
    this.addSelectorListeners(this._postMessageSelector);
    this._postThreadSelector = this._window.findChildByName("post_thread_selector");
    this._postThreadSelector.addEventListener(WindowMouseEvent.OVER, this.onPostThreadSelectorHover);
    this.addSelectorListeners(this._postThreadSelector);
    this._moderateSelector = this._window.findChildByName("moderate_selector");
    this._moderateSelector.addEventListener(WindowMouseEvent.OVER, this.onModerateSelectorHover);
    this.addSelectorListeners(this._moderateSelector);
    this._readPermissions = ForumSettingsView.setSelectorState(this._readSelector, 0, this._forumData.readPermissions);
    this._postMessagePermissions = ForumSettingsView.setSelectorState(
      this._postMessageSelector,
      this._readPermissions,
      this._forumData.postMessagePermissions,
    );
    this._postThreadPermissions = ForumSettingsView.setSelectorState(
      this._postThreadSelector,
      this._postMessagePermissions,
      this._forumData.postThreadPermissions,
    );
    this._moderatePermissions = ForumSettingsView.setSelectorState(
      this._moderateSelector,
      2,
      this._forumData.moderatePermissions,
    );
  }
  addSelectorListeners(e) {
    for (let t = 0; t < e.numSelectables; t++) {
      let r = e.getSelectableAt(t);
      r?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectionChanged);
      r?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectionChanged);
    }
  }
  static setSelectorState(e, t, r) {
    let a = r;
    if (a < t) {
      a = t;
    }
    for (let s = 0; s < t; s++) {
      let o = e.getSelectableByName(String(s));
      if (o != null) {
        o.disable();
        o.blend = ForumSettingsView.DISABLED_BLEND;
        let d = e.parent?.findChildByName(`label${s}`);
        if (d != null) {
          d.blend = ForumSettingsView.DISABLED_BLEND;
        }
      }
    }
    for (let s = t; s < 4; s++) {
      let o = e.getSelectableByName(String(s));
      if (o != null) {
        o.enable();
        o.blend = 1;
        let d = e.parent?.findChildByName(`label${s}`);
        if (d != null) {
          d.blend = 1;
        }
        if (s === a) {
          e.setSelected(o);
        }
      }
    }
    return a;
  }
  static getSelectorState(e) {
    return Number(e.getSelected()?.name ?? 0);
  }
  onSelectionChanged = __name(() => {
    this._readPermissions = ForumSettingsView.getSelectorState(this._readSelector);
    this._postMessagePermissions = ForumSettingsView.setSelectorState(
      this._postMessageSelector,
      this._readPermissions,
      ForumSettingsView.getSelectorState(this._postMessageSelector),
    );
    this._postThreadPermissions = ForumSettingsView.setSelectorState(
      this._postThreadSelector,
      this._postMessagePermissions,
      ForumSettingsView.getSelectorState(this._postThreadSelector),
    );
    this._moderatePermissions = ForumSettingsView.getSelectorState(this._moderateSelector);
  }, "onSelectionChanged");
  onTopAreaClick = __name(() => {
    this._controller.context.createLinkEvent(`group/${this._forumData.groupId}`);
  }, "onTopAreaClick");
  onPostButtonClick = __name(() => {
    this._controller.updateForumSettings(
      this._forumData.groupId,
      this._readPermissions,
      this._postMessagePermissions,
      this._postThreadPermissions,
      this._moderatePermissions,
    );
    this.dispose();
  }, "onPostButtonClick");
  onCancelButtonClick = __name(() => {
    this.dispose();
  }, "onCancelButtonClick");
  onReadSelectorHover = __name(() => {
    this._controller.tracking?.trackEventLogOncePerSession("InterfaceExplorer", "hover", "forum.can.read.seen");
  }, "onReadSelectorHover");
  onPostMessageSelectorHover = __name(() => {
    this._controller.tracking?.trackEventLogOncePerSession("InterfaceExplorer", "hover", "forum.can.post.seen");
  }, "onPostMessageSelectorHover");
  onPostThreadSelectorHover = __name(() => {
    this._controller.tracking?.trackEventLogOncePerSession("InterfaceExplorer", "hover", "forum.can.start.thread.seen");
  }, "onPostThreadSelectorHover");
  onModerateSelectorHover = __name(() => {
    this._controller.tracking?.trackEventLogOncePerSession("InterfaceExplorer", "hover", "forum.can.moderate.seen");
  }, "onModerateSelectorHover");
};
