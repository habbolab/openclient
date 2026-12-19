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
    this._types.push(new _ia455be072c2ae7());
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
    this._types.push(new _ic38ca0f1746d9b());
    this._types.push(new MoveUser());
    this._types.push(new MoveUserToFurni());
    this._types.push(new _i957ed21782a984());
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
    this._types.push(new _i6e05925db5aa00());
    this._types.push(new _ib651356c3211cd());
    this._types.push(new _iacbf374453acea());
    this._types.push(new _i11e417e4bbc101());
    this._types.push(new _if020031395f114());
    this._types.push(new ProgressRewardTrack());
    this._types.push(new ResetRewardTrack());
    this._types.push(new SetFurniTransparency());
    this._types.push(new SetFurniHighlight());
    this._types.push(new SendLinkMessage());
    this._types.push(new SendLinkDataframe());
    this._types.push(new _i80e9a06ef85fe2(false));
    this._types.push(new _i80e9a06ef85fe2(true));
    this._types.push(new _id94b4e035d8d21());
    this._types.push(new _ie144b5bc19c120());
    this._types.push(new _i8dbd2c6efb7d94());
    this._types.push(new _i9438e87df1aaa0());
    this._types.push(new _i71b6d6a0867cf0());
    this._types.push(new _i1e4e3e8b00240c());
    this._types.push(new _i9145aca1d79558());
    this._types.push(new _i6c1eb2038d305e());
    this._types.push(new _i64690abe61690c());
    this._types.push(new _i15e90566fe65cd());
    this._types.push(new _i3c87b8abccc472());
    this._types.push(new _i0ce036456b097a());
  }
  get types() {
    return this._types;
  }
  getByCode(e) {
    for (let t of this._types) if (t.code === e || t.negativeCode === e) return t;
    return null;
  }
  getElementByCode(e) {
    return this.getByCode(e);
  }
  acceptTriggerable(e) {
    return e instanceof ActionDefinition;
  }
  getKey() {
    return "action";
  }
};
