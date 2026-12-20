var GroupInvitationPopup = class {
  constructor(controller) {
    this._controller = controller;
    this._window = controller.createFrame("group_invitation");
    this._r87a37725906256(true);
    this._window.center();
  }
  static {
    __name(this, "GroupInvitationPopup");
  }
  _window;
  _disposed = false;
  _updating = false;
  _r87a37725906256(e) {
    let t = e ? "addEventListener" : "removeEventListener";
    this.closeButton[t](WindowMouseEvent.CLICK, this.onLater);
    this._r32802762cd6537[t](WindowMouseEvent.CLICK, this.onLater);
    this.acceptButton[t](WindowMouseEvent.CLICK, this.onAccept);
    this._r3faeb746e119f2[t](WindowMouseEvent.CLICK, this.onReject);
    this._r3cf3b56d768cf5[t](WindowEvent.WINDOW_EVENT_SELECTED, this._re328aefa1ddd19);
    this._r3cf3b56d768cf5[t](WindowEvent.WINDOW_EVENT_UNSELECTED, this._re328aefa1ddd19);
    this._r28047a8526732c[t](WindowEvent.WINDOW_EVENT_SELECTED, this._re328aefa1ddd19);
    this._rdeb99cad056c3a[t](WindowMouseEvent.CLICK, this._r6bd49823c58504);
  }
  show(e) {
    this.nameText.text = e.name;
    this.descriptionText.text = e.description;
    this.badge.groupId = e.groupId;
    this.badge.badgeId = e.badgeCode;
    this._updating = true;
    this._r3cf3b56d768cf5.unselect();
    this._r28047a8526732c.selection = 0;
    WindowUtils.disableSection(this._r28047a8526732c);
    this._updating = false;
    this.errorText.visible = false;
    this._rc89e32e6426729(false);
    this._window.visible = true;
    this._window.activate();
  }
  hide() {
    this._updating = true;
    this._r28047a8526732c.selection = this._r28047a8526732c.selection;
    this._updating = false;
    this._window.visible = false;
  }
  showError(e) {
    this.errorText.visible = true;
    this.errorText.caption = "${groups.result." + e + "}";
  }
  _rc89e32e6426729(e) {
    WindowUtils.disableSection(this.acceptButton, e);
    WindowUtils.disableSection(this._r3faeb746e119f2, e);
  }
  onAccept = __name(() => this._controller._r747a94dfe40e55(true), "onAccept");
  onReject = __name(() => this._controller._r747a94dfe40e55(false), "onReject");
  onLater = __name(() => this._controller._r2454ae92c50b15(), "onLater");
  _re328aefa1ddd19 = __name(() => {
    if (this._updating) return;
    let isSelected = this._r3cf3b56d768cf5.isSelected;
    this._controller._r59eb8abd379fc5(isSelected && this._r28047a8526732c.selection === 0);
    this._controller._r2f702155bda759(isSelected && this._r28047a8526732c.selection === 1);
    WindowUtils.disableSection(this._r28047a8526732c, !isSelected);
  }, "_re328aefa1ddd19");
  _r6bd49823c58504 = __name(() => {
    if (this._r3cf3b56d768cf5.isSelected) {
      this._r3cf3b56d768cf5.unselect();
    } else {
      this._r3cf3b56d768cf5.select();
    }
  }, "_r6bd49823c58504");
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._r87a37725906256(false);
      this._window.dispose();
    }
  }
  get disposed() {
    return this._disposed;
  }
  get badge() {
    return this._window.findChildByName("group_badge").widget;
  }
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get _r32802762cd6537() {
    return this._window.findChildByName("later");
  }
  get acceptButton() {
    return this._window.findChildByName("accept");
  }
  get _r3faeb746e119f2() {
    return this._window.findChildByName("reject");
  }
  get _r3cf3b56d768cf5() {
    return this._window.findChildByName("suppress_session");
  }
  get _r28047a8526732c() {
    return this._window.findChildByName("suppression_scope");
  }
  get _rdeb99cad056c3a() {
    return this._window.findChildByName("suppress_session_label");
  }
  get nameText() {
    return this._window.findChildByName("group_name");
  }
  get descriptionText() {
    return this._window.findChildByName("group_description");
  }
  get errorText() {
    return this._window.findChildByName("error_text");
  }
};
