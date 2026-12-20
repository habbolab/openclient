var TriggerConfs = class {
  static {
    __name(this, "TriggerConfs");
  }
  _confs = [];
  constructor() {
    this._confs.push(new AvatarSaysSomething());
    this._confs.push(new AvatarWalksOnFurni());
    this._confs.push(new AvatarWalksOffFurni());
    this._confs.push(new TriggerOnce());
    this._confs.push(new UseStuff());
    this._confs.push(new TriggerPeriodically());
    this._confs.push(new AvatarEntersRoom());
    this._confs.push(new GameStarts());
    this._confs.push(new GameEnds());
    this._confs.push(new ScoreAchieved());
    this._confs.push(new AvatarCaught());
    this._confs.push(new AvatarCaughtSecondary());
    this._confs.push(new TriggerPeriodicLong());
    this._confs.push(new BotDestinationReached());
    this._confs.push(new BotAvatarReached());
    this._confs.push(new ClockReachTime());
    this._confs.push(new PerformAction());
    this._confs.push(new ReceiveSignal());
    this._confs.push(new AvatarClicksFurni());
    this._confs.push(new TriggerPeriodicShort());
    this._confs.push(new StateChange());
    this._confs.push(new AvatarClicksTile());
    this._confs.push(new VariableUpdate());
    this._confs.push(new AvatarLeavesRoom());
    this._confs.push(new UserClicksUser());
    this._confs.push(new TransactionCompleted());
    this._confs.push(new TransactionFailed());
    this._confs.push(new RoomInitialized());
    this._confs.push(new ReceiveLinkMessage());
    this._confs.push(new ReceiveLinkDataframe());
    this._confs.push(new GroupMembershipChange());
    this._confs.push(new CinematicSkipped());
    this._confs.push(new UIClosed());
    this._confs.push(new ReceiveUIInput());
    this._confs.push(new UserClicksContextMenu());
  }
  get confs() {
    return this._confs;
  }
  getByCode(code) {
    for (let conf of this._confs) if (conf.code === code) return conf;
    return null;
  }
  getElementByCode(code) {
    return this.getByCode(code);
  }
  acceptTriggerable(triggerable) {
    return triggerable instanceof TriggerDefinition;
  }
  getKey() {
    return "trigger";
  }
};
