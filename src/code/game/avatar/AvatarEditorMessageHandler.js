var AvatarEditorMessageHandler = class {
  static {
    __name(this, "AvatarEditorMessageHandler");
  }
  _communication;
  _controller;
  constructor(e, t) {
    this._controller = e;
    this._communication = t;
    this._communication.addHabboConnectionMessageEvent(new WardrobeMessageEvent(this.onWardrobe));
    this._communication.addHabboConnectionMessageEvent(new UserRightsMessageEvent(this.onUserRights));
    this._communication.addHabboConnectionMessageEvent(new AvatarEffectAddedMessageEvent(this.onAvatarEffectAdded));
    this._communication.addHabboConnectionMessageEvent(
      new AvatarEffectExpiredMessageEvent(this.onAvatarEffectExpired),
    );
    this._communication.addHabboConnectionMessageEvent(
      new AvatarEffectActivatedMessageEvent(this.onAvatarEffectActivated),
    );
    this._communication.addHabboConnectionMessageEvent(
      new AvatarEffectSelectedMessageEvent(this.onAvatarEffectSelected),
    );
    this._communication.addHabboConnectionMessageEvent(new AvatarEffectMessageEvent(this.onRoomAvatarEffects));
    this._communication.addHabboConnectionMessageEvent(
      new CheckUserNameResultMessageEvent(this.onCheckUserNameResult),
    );
  }
  dispose() {
    this._communication = null;
    this._controller = null;
  }
  saveWardrobeOutfit(e, t) {
    if (this._communication == null) return;
    let r = new SaveWardrobeOutfitMessageComposer(e, t.figure, t.gender);
    this._communication.connection?.send(r);
    r.dispose();
  }
  checkName(e) {
    this._communication?.connection?.send(new CheckUserNameMessageComposer(e));
  }
  getWardrobe() {
    if (this._communication == null) return;
    let e = new GetWardrobeMessageComposer();
    this._communication.connection?.send(e);
    e.dispose();
  }
  onCheckUserNameResult = __name((e) => {
    let t = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    let r = t?.view.avatarEditorNameChangeView ?? null;
    if (t == null || r == null) return;
    let a = ClassUtils.getParserAs(e, CheckUserNameResultMessageParser);
    if (a != null) {
      if (a.resultCode === ChangeUserNameResultMessageEvent.NAME_OK) {
        r.checkedName = a.name;
      } else {
        r.setNameNotAvailableView(a.resultCode, a.name, a.nameSuggestions ?? []);
      }
    }
  }, "onCheckUserNameResult");
  onWardrobe = __name((e) => {
    (this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null)?.wardrobe?.updateSlots(
      e.state,
      e.outfits,
    );
  }, "onWardrobe");
  onUserRights = __name((e) => {
    let t = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    if (t != null) {
      t.clubMemberLevel =
        e.clubLevel !== HabboClubLevelEnum.NO_CLUB ? HabboClubLevelEnum.VIP : HabboClubLevelEnum.NO_CLUB;
      t.update();
    }
  }, "onUserRights");
  onAvatarEffectAdded = __name((e) => {
    this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR)?.effects?.reset();
  }, "onAvatarEffectAdded");
  onAvatarEffectActivated = __name((e) => {
    let t = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    if (t != null) {
      t.effects?.reset();
      t.figureData.avatarEffectType = e.getParser().type;
      t.figureData.updateView();
    }
  }, "onAvatarEffectActivated");
  onAvatarEffectExpired = __name((e) => {
    let t = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    if (t != null) {
      t.effects?.reset();
      let r = e.getParser().type;
      if (t.figureData.avatarEffectType === r) {
        t.figureData.avatarEffectType = -1;
        t.figureData.updateView();
      }
    }
  }, "onAvatarEffectExpired");
  onRoomAvatarEffects = __name((e) => {
    let t = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    let r = this._controller?.roomDesktop?.roomSession?.ownUserRoomId ?? -1;
    if (t != null && r === e.getParser().userId) {
      t.figureData.avatarEffectType = e.getParser().effectId;
      t.figureData.updateView();
    }
  }, "onRoomAvatarEffects");
  onAvatarEffectSelected = __name((e) => {
    let t = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    if (t != null) {
      t.figureData.avatarEffectType = e.getParser().type;
      t.figureData.updateView();
    }
  }, "onAvatarEffectSelected");
};
