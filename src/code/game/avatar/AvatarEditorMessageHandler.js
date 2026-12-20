var AvatarEditorMessageHandler = class {
  static {
    __name(this, "AvatarEditorMessageHandler");
  }
  _communication;
  _controller;
  constructor(controller, communication) {
    this._controller = controller;
    this._communication = communication;
    this._communication.addHabboConnectionMessageEvent(new WardrobeMessageEvent(this.onWardrobe));
    this._communication.addHabboConnectionMessageEvent(new UserRightsMessageEvent(this.onUserRights));
    this._communication.addHabboConnectionMessageEvent(new AvatarEffectAddedMessageEvent(this.onAvatarEffectAdded));
    this._communication.addHabboConnectionMessageEvent(new AvatarEffectExpiredMessageEvent(this.onAvatarEffectExpired));
    this._communication.addHabboConnectionMessageEvent(
      new AvatarEffectActivatedMessageEvent(this.onAvatarEffectActivated),
    );
    this._communication.addHabboConnectionMessageEvent(
      new AvatarEffectSelectedMessageEvent(this.onAvatarEffectSelected),
    );
    this._communication.addHabboConnectionMessageEvent(new AvatarEffectMessageEvent(this.onRoomAvatarEffects));
    this._communication.addHabboConnectionMessageEvent(new CheckUserNameResultMessageEvent(this.onCheckUserNameResult));
  }
  dispose() {
    this._communication = null;
    this._controller = null;
  }
  saveWardrobeOutfit(e, outfit) {
    if (this._communication == null) return;
    let saveWardrobeOutfitMessageComposer = new SaveWardrobeOutfitMessageComposer(e, outfit.figure, outfit.gender);
    this._communication.connection?.send(saveWardrobeOutfitMessageComposer);
    saveWardrobeOutfitMessageComposer.dispose();
  }
  checkName(e) {
    this._communication?.connection?.send(new CheckUserNameMessageComposer(e));
  }
  getWardrobe() {
    if (this._communication == null) return;
    let getWardrobeMessageComposer = new GetWardrobeMessageComposer();
    this._communication.connection?.send(getWardrobeMessageComposer);
    getWardrobeMessageComposer.dispose();
  }
  onCheckUserNameResult = __name((e) => {
    let editor = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    let avatarEditorNameChangeView = editor?.view.avatarEditorNameChangeView ?? null;
    if (editor == null || avatarEditorNameChangeView == null) return;
    let a = ClassUtils.getParserAs(e, CheckUserNameResultMessageParser);
    if (a != null) {
      if (a.resultCode === ChangeUserNameResultMessageEvent.NAME_OK) {
        avatarEditorNameChangeView.checkedName = a.name;
      } else {
        avatarEditorNameChangeView.setNameNotAvailableView(a.resultCode, a.name, a.nameSuggestions ?? []);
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
    let editor = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    if (editor != null) {
      editor.clubMemberLevel =
        e.clubLevel !== HabboClubLevelEnum.NO_CLUB ? HabboClubLevelEnum.VIP : HabboClubLevelEnum.NO_CLUB;
      editor.update();
    }
  }, "onUserRights");
  onAvatarEffectAdded = __name((e) => {
    this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR)?.effects?.reset();
  }, "onAvatarEffectAdded");
  onAvatarEffectActivated = __name((e) => {
    let editor = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    if (editor != null) {
      editor.effects?.reset();
      editor.figureData.avatarEffectType = e.getParser().type;
      editor.figureData.updateView();
    }
  }, "onAvatarEffectActivated");
  onAvatarEffectExpired = __name((e) => {
    let editor = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    if (editor != null) {
      editor.effects?.reset();
      let type = e.getParser().type;
      if (editor.figureData.avatarEffectType === type) {
        editor.figureData.avatarEffectType = -1;
        editor.figureData.updateView();
      }
    }
  }, "onAvatarEffectExpired");
  onRoomAvatarEffects = __name((e) => {
    let editor = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    let ownUserRoomId = this._controller?.roomDesktop?.roomSession?.ownUserRoomId ?? -1;
    if (editor != null && ownUserRoomId === e.getParser().userId) {
      editor.figureData.avatarEffectType = e.getParser().effectId;
      editor.figureData.updateView();
    }
  }, "onRoomAvatarEffects");
  onAvatarEffectSelected = __name((e) => {
    let editor = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    if (editor != null) {
      editor.figureData.avatarEffectType = e.getParser().type;
      editor.figureData.updateView();
    }
  }, "onAvatarEffectSelected");
};
