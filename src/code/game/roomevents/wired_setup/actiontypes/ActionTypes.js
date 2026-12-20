var ActionTypes = class {
  static {
    __name(this, "ActionTypes");
  }
  _types = [];
  constructor() {
    this._types.push(new ToggleFurniState());
    this._types.push(new Reset());
    this._types.push(new SetFurniStateTo());
    this._types.push(new MoveFurni());
    this._types.push(new GiveScore());
    this._types.push(new Chat());
    this._types.push(new Teleport());
    this._types.push(new JoinTeam());
    this._types.push(new LeaveTeam());
    this._types.push(new Chase());
    this._types.push(new Flee());
    this._types.push(new MoveToDirection());
    this._types.push(new GiveScoreToPredefinedTeam());
    this._types.push(new ToggleToRandomState());
    this._types.push(new MoveFurniTo());
    this._types.push(new GiveReward());
    this._types.push(new CallAnotherStack());
    this._types.push(new KickFromRoom());
    this._types.push(new MuteUser());
    this._types.push(new BotTeleport());
    this._types.push(new BotMove());
    this._types.push(new RenamePet());
    this._types.push(new BotTalk());
    this._types.push(new BotGiveHandItem());
    this._types.push(new BotFollowAvatar());
    this._types.push(new BotChangeFigure());
    this._types.push(new BotTalkDirectToAvatar());
    this._types.push(new ControlClock());
    this._types.push(new SetFurniAltitude());
    this._types.push(new SendSignal());
    this._types.push(new FreezeUser());
    this._types.push(new UnfreezeUser());
    this._types.push(new RelativeFurniMove());
    this._types.push(new MoveFurniToFurni());
    this._types.push(new MoveFurniToUser());
    this._types.push(new AdjustClock());
    this._types.push(new GiveVariable());
    this._types.push(new RemoveVariable());
    this._types.push(new ChangeVariable());
    this._types.push(new MoveUser());
    this._types.push(new MoveUserToFurni());
    this._types.push(new UserWalkToFurni());
    this._types.push(new TeleportToRoom());
    this._types.push(new GiveCurrencyFromChest());
    this._types.push(new GiveItemsFromChest());
    this._types.push(new InitiateTransaction());
    this._types.push(new CancelTransaction());
    this._types.push(new WriteToLogs());
    this._types.push(new ProgressAchievement());
    this._types.push(new GiveEffect());
    this._types.push(new OverrideHeight());
    this._types.push(new SetClickSettings());
    this._types.push(new PlaceFurni());
    this._types.push(new RemoveFurni());
    this._types.push(new MoveAsGroup());
    this._types.push(new MoveTowards());
    this._types.push(new SetSpeechVisibility());
    this._types.push(new SetUserEffect());
    this._types.push(new SetSandboxUserEffect());
    this._types.push(new PlayTraxSound());
    this._types.push(new ProgressRewardTrack());
    this._types.push(new ResetRewardTrack());
    this._types.push(new SetFurniTransparency());
    this._types.push(new SetFurniHighlight());
    this._types.push(new SendLinkMessage());
    this._types.push(new SendLinkDataframe());
    this._types.push(new ManageGroupMembership(false));
    this._types.push(new ManageGroupMembership(true));
    this._types.push(new StartCinematic());
    this._types.push(new EndCinematic());
    this._types.push(new CinematicShake());
    this._types.push(new CinematicMove());
    this._types.push(new CinematicFollow());
    this._types.push(new CinematicZoom());
    this._types.push(new CinematicCloseSpeech());
    this._types.push(new CinematicFx());
    this._types.push(new CinematicSpeech());
    this._types.push(new CinematicDarkness());
    this._types.push(new OpenWiredUI());
    this._types.push(new CloseWiredUI());
  }
  get types() {
    return this._types;
  }
  getByCode(code) {
    for (let type of this._types) if (type.code === code || type.negativeCode === code) return type;
    return null;
  }
  getElementByCode(code) {
    return this.getByCode(code);
  }
  acceptTriggerable(triggerable) {
    return triggerable instanceof ActionDefinition;
  }
  getKey() {
    return "action";
  }
};
