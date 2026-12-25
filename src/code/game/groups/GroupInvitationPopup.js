var GroupInvitationPopup = class {
  constructor(controller) {
    this._controller = controller;
    this._window = controller.createFrame("group_invitation");
    this.toggleListeners(true);
    this._window.center();
  }
  static {
    __name(this, "GroupInvitationPopup");
  }
  _window;
  _disposed = false;
  _updating = false;
  toggleListeners(add) {
    let listenerMethod = add ? "addEventListener" : "removeEventListener";
    this.closeButton[listenerMethod](WindowMouseEvent.CLICK, this.onLater);
    this.laterButton[listenerMethod](WindowMouseEvent.CLICK, this.onLater);
    this.acceptButton[listenerMethod](WindowMouseEvent.CLICK, this.onAccept);
    this.rejectButton[listenerMethod](WindowMouseEvent.CLICK, this.onReject);
    this.suppressSessionCheckbox[listenerMethod](WindowEvent.WINDOW_EVENT_SELECTED, this.onSuppressionChanged);
    this.suppressSessionCheckbox[listenerMethod](WindowEvent.WINDOW_EVENT_UNSELECTED, this.onSuppressionChanged);
    this.suppressionScopeRadio[listenerMethod](WindowEvent.WINDOW_EVENT_SELECTED, this.onSuppressionChanged);
    this.suppressSessionLabel[listenerMethod](WindowMouseEvent.CLICK, this.onSuppressLabelClick);
  }
  show(invitation) {
    this.nameText.text = invitation.name;
    this.descriptionText.text = invitation.description;
    this.badge.groupId = invitation.groupId;
    this.badge.badgeId = invitation.badgeCode;
    this._updating = true;
    this.suppressSessionCheckbox.unselect();
    this.suppressionScopeRadio.selection = 0;
    WindowUtils.disableSection(this.suppressionScopeRadio);
    this._updating = false;
    this.errorText.visible = false;
    this.setActionsDisabled(false);
    this._window.visible = true;
    this._window.activate();
  }
  hide() {
    this._updating = true;
    this.suppressionScopeRadio.selection = this.suppressionScopeRadio.selection;
    this._updating = false;
    this._window.visible = false;
  }
  showError(resultCode) {
    this.errorText.visible = true;
    this.errorText.caption = "${groups.result." + resultCode + "}";
  }
  setActionsDisabled(disabled) {
    WindowUtils.disableSection(this.acceptButton, disabled);
    WindowUtils.disableSection(this.rejectButton, disabled);
  }
  onAccept = __name(() => this._controller.respondToCurrentInvitation(true), "onAccept");
  onReject = __name(() => this._controller.respondToCurrentInvitation(false), "onReject");
  onLater = __name(() => this._controller.postponeCurrentInvitation(), "onLater");
  onSuppressionChanged = __name(() => {
    if (this._updating) return;
    let isSelected = this.suppressSessionCheckbox.isSelected;
    this._controller.setCurrentInviterMuted(isSelected && this.suppressionScopeRadio.selection === 0);
    this._controller.setAllInvitationsMuted(isSelected && this.suppressionScopeRadio.selection === 1);
    WindowUtils.disableSection(this.suppressionScopeRadio, !isSelected);
  }, "onSuppressionChanged");
  onSuppressLabelClick = __name(() => {
    if (this.suppressSessionCheckbox.isSelected) {
      this.suppressSessionCheckbox.unselect();
    } else {
      this.suppressSessionCheckbox.select();
    }
  }, "onSuppressLabelClick");
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.toggleListeners(false);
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
  get laterButton() {
    return this._window.findChildByName("later");
  }
  get acceptButton() {
    return this._window.findChildByName("accept");
  }
  get rejectButton() {
    return this._window.findChildByName("reject");
  }
  get suppressSessionCheckbox() {
    return this._window.findChildByName("suppress_session");
  }
  get suppressionScopeRadio() {
    return this._window.findChildByName("suppression_scope");
  }
  get suppressSessionLabel() {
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
