var GroupInviteFriendView = class {
  static {
    __name(this, "GroupInviteFriendView");
  }
  _window;
  _controller = null;
  _friend = null;
  _figure = null;
  _groupId = 0;
  _disposed = false;
  constructor(template) {
    this._window = template.clone();
    this.faceBitmap.disposesBitmap = false;
  }
  initialize(controller, groupId, friend) {
    this._controller = controller;
    this._groupId = groupId;
    this._rcee9042fc6cc1a(friend);
    this.profileRegion.addEventListener(WindowMouseEvent.CLICK, this.onProfile);
    this._rf70e53fc7f80f5.addEventListener(WindowMouseEvent.CLICK, this.onInvite);
    this.updateState();
  }
  _rcee9042fc6cc1a(friend) {
    this._friend = friend;
    this.nameText.text = friend.name;
    if (this._figure !== friend.figure || this.faceBitmap.bitmap == null) {
      this._figure = friend.figure;
      this.renderFace();
    }
  }
  renderFace() {
    this.clearFace();
    if (!this._figure) return;
    let avatarImage = this._controller.avatarRenderManager_.createAvatarImage(
      this._figure,
      AvatarScaleType.LARGE,
      null,
      this,
    );
    if (avatarImage) {
      try {
        this.faceBitmap.bitmap = HabboFaceFocuser.focusUserFace(avatarImage, AvatarSetType.HEAD, 2, 1);
      } finally {
        avatarImage.dispose();
      }
      this.faceBitmap.invalidate();
    }
  }
  avatarImageReady(figure) {
    if (!this._disposed && this._friend && this._figure === figure) {
      this.renderFace();
    }
  }
  clearFace() {
    if (this.faceBitmap.bitmap) {
      this.faceBitmap.bitmap.dispose();
      this.faceBitmap.bitmap = null;
      this.faceBitmap.invalidate();
    }
  }
  updateState() {
    let inviteState = this._controller._r5d16e4091959c5(this._groupId, this.userId);
    WindowUtils.disableSection(this._rf70e53fc7f80f5, inviteState !== 0);
    this._rf70e53fc7f80f5.caption =
      inviteState === 2
        ? "${groups.invite_friends.sent}"
        : inviteState === 1
          ? "${groups.invite_friends.sending}"
          : "${groups.invite_friends.invite}";
  }
  onInvite = __name(() => this._controller?._r72e6a022792ad8(this._groupId, this.userId), "onInvite");
  onProfile = __name(() => this._controller?.openProfile(this.userId), "onProfile");
  recycle() {
    this._rf70e53fc7f80f5.removeEventListener(WindowMouseEvent.CLICK, this.onInvite);
    this.profileRegion.removeEventListener(WindowMouseEvent.CLICK, this.onProfile);
    WindowUtils.disableSection(this._rf70e53fc7f80f5, false);
    this.clearFace();
    this._figure = null;
    this._friend = null;
    this._controller = null;
    this._groupId = 0;
  }
  dispose() {
    if (!this._disposed) {
      this.recycle();
      this._window.dispose();
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get userId() {
    return this._friend.id;
  }
  get window() {
    return this._window;
  }
  get nameText() {
    return this._window.findChildByName("friend_name");
  }
  get profileRegion() {
    return this._window.findChildByName("profile_region");
  }
  get faceBitmap() {
    return this._window.findChildByName("face_bitmap");
  }
  get _rf70e53fc7f80f5() {
    return this._window.findChildByName("invite");
  }
};
