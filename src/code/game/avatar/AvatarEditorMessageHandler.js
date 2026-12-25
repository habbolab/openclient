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
  saveWardrobeOutfit(slotId, outfit) {
    if (this._communication == null) return;
    let saveWardrobeOutfitMessageComposer = new SaveWardrobeOutfitMessageComposer(slotId, outfit.figure, outfit.gender);
    this._communication.connection?.send(saveWardrobeOutfitMessageComposer);
    saveWardrobeOutfitMessageComposer.dispose();
  }
  checkName(name) {
    this._communication?.connection?.send(new CheckUserNameMessageComposer(name));
  }
  getWardrobe() {
    if (this._communication == null) return;
    let getWardrobeMessageComposer = new GetWardrobeMessageComposer();
    this._communication.connection?.send(getWardrobeMessageComposer);
    getWardrobeMessageComposer.dispose();
  }
  onCheckUserNameResult = __name((event) => {
    let editor = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    let avatarEditorNameChangeView = editor?.view.avatarEditorNameChangeView ?? null;
    if (editor == null || avatarEditorNameChangeView == null) return;
    let parser = ClassUtils.getParserAs(event, CheckUserNameResultMessageParser);
    if (!(parser == null || !avatarEditorNameChangeView.isNameCheckPendingFor(parser.name))) {
      if (parser.resultCode === ChangeUserNameResultMessageEvent.NAME_OK) {
        avatarEditorNameChangeView.checkedName = parser.name;
      } else {
        avatarEditorNameChangeView.setNameNotAvailableView(
          parser.resultCode,
          parser.name,
          parser.nameSuggestions ?? [],
        );
      }
    }
  }, "onCheckUserNameResult");
  onWardrobe = __name((event) => {
    (this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null)?.wardrobe?.updateSlots(
      event.state,
      event.outfits,
    );
  }, "onWardrobe");
  onUserRights = __name((event) => {
    let editor = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    if (editor != null) {
      editor.clubMemberLevel =
        event.clubLevel !== HabboClubLevelEnum.NO_CLUB ? HabboClubLevelEnum.VIP : HabboClubLevelEnum.NO_CLUB;
      editor.update();
    }
  }, "onUserRights");
  onAvatarEffectAdded = __name((event) => {
    this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR)?.effects?.reset();
  }, "onAvatarEffectAdded");
  onAvatarEffectActivated = __name((event) => {
    let editor = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    if (editor != null) {
      editor.effects?.reset();
      editor.figureData.avatarEffectType = event.getParser().type;
      editor.figureData.updateView();
    }
  }, "onAvatarEffectActivated");
  onAvatarEffectExpired = __name((event) => {
    let editor = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    if (editor != null) {
      editor.effects?.reset();
      let type = event.getParser().type;
      if (editor.figureData.avatarEffectType === type) {
        editor.figureData.avatarEffectType = -1;
        editor.figureData.updateView();
      }
    }
  }, "onAvatarEffectExpired");
  onRoomAvatarEffects = __name((event) => {
    let editor = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    let ownUserRoomId = this._controller?.roomDesktop?.roomSession?.ownUserRoomId ?? -1;
    if (editor != null && ownUserRoomId === event.getParser().userId) {
      editor.figureData.avatarEffectType = event.getParser().effectId;
      editor.figureData.updateView();
    }
  }, "onRoomAvatarEffects");
  onAvatarEffectSelected = __name((event) => {
    let editor = this._controller?.getEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR) ?? null;
    if (editor != null) {
      editor.figureData.avatarEffectType = event.getParser().type;
      editor.figureData.updateView();
    }
  }, "onAvatarEffectSelected");
};
