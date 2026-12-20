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
  constructor(mainView, windowX, windowY, forumData) {
    this._mainView = mainView;
    this._controller = this._mainView.controller;
    this._forumData = forumData;
    this._window = this._controller.windowManager.buildFromXML(
      this._controller.assets.getAssetByName("groupforum_forum_settings_xml")?.content,
    );
    this._window.x = windowX;
    let width = this._controller.windowManager.getDesktop(1)?.width ?? this._window.width;
    if (this._window.x + this._window.width > width) {
      this._window.x = width - this._window.width;
    }
    this._window.y = windowY;
    this.initControls();
  }
  focus(forumData) {
    if (this._forumData !== forumData) {
      this._forumData = forumData;
      this.initControls();
    }
    this._window.activate();
  }
  dispose() {
    this._controller.forumSettingsView = null;
    this._window.dispose();
  }
  initControls() {
    let topArea = GroupForumView.initTopAreaForForum(this._window, this._forumData);
    topArea.removeEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    topArea.addEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    let cancelButton = this._window.findChildByName("cancel_btn");
    cancelButton?.removeEventListener(WindowMouseEvent.CLICK, this.onCancelButtonClick);
    cancelButton?.addEventListener(WindowMouseEvent.CLICK, this.onCancelButtonClick);
    let headerButtonClose = this._window.findChildByName("header_button_close");
    headerButtonClose?.removeEventListener(WindowMouseEvent.CLICK, this.onCancelButtonClick);
    headerButtonClose?.addEventListener(WindowMouseEvent.CLICK, this.onCancelButtonClick);
    let okButton = this._window.findChildByName("ok_btn");
    okButton?.removeEventListener(WindowMouseEvent.CLICK, this.onPostButtonClick);
    okButton?.addEventListener(WindowMouseEvent.CLICK, this.onPostButtonClick);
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
  addSelectorListeners(selectorWindow) {
    for (let i = 0; i < selectorWindow.numSelectables; i++) {
      let selectable = selectorWindow.getSelectableAt(i);
      selectable?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectionChanged);
      selectable?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectionChanged);
    }
  }
  static setSelectorState(selectorWindow, minState, requestedState) {
    let state = requestedState;
    if (state < minState) {
      state = minState;
    }
    for (let i = 0; i < minState; i++) {
      let selectableByName = selectorWindow.getSelectableByName(String(i));
      if (selectableByName != null) {
        selectableByName.disable();
        selectableByName.blend = ForumSettingsView.DISABLED_BLEND;
        let childByName = selectorWindow.parent?.findChildByName(`label${i}`);
        if (childByName != null) {
          childByName.blend = ForumSettingsView.DISABLED_BLEND;
        }
      }
    }
    for (let i = minState; i < 4; i++) {
      let selectableByName = selectorWindow.getSelectableByName(String(i));
      if (selectableByName != null) {
        selectableByName.enable();
        selectableByName.blend = 1;
        let childByName = selectorWindow.parent?.findChildByName(`label${i}`);
        if (childByName != null) {
          childByName.blend = 1;
        }
        if (i === state) {
          selectorWindow.setSelected(selectableByName);
        }
      }
    }
    return state;
  }
  static getSelectorState(selectorWindow) {
    return Number(selectorWindow.getSelected()?.name ?? 0);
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
