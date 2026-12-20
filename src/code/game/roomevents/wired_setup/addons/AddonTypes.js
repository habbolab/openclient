var AddonTypes = class {
  static {
    __name(this, "AddonTypes");
  }
  _types = [];
  constructor() {
    this._types.push(new ConditionEvaluation());
    this._types.push(new PickOneRandomlyPropagation());
    this._types.push(new PickUnseenPropagation());
    this._types.push(new ExceedExecutions());
    this._types.push(new NoMoveAnimation());
    this._types.push(new MovePhysics());
    this._types.push(new CarryUsers());
    this._types.push(new AnimationTime());
    this._types.push(new FurniSelectorFilter());
    this._types.push(new UserSelectorFilter());
    this._types.push(new FurniVariableFilter());
    this._types.push(new UserVariableFilter());
    this._types.push(new UsernamePlaceholderAddon());
    this._types.push(new VariablePlaceholderAddon());
    this._types.push(new VariableCapturerAddon());
    this._types.push(new ExecuteInOrder());
    this._types.push(new ChestItemTypeScanner());
    this._types.push(new FurniNamePlaceholderAddon());
    this._types.push(new CustomContract());
    this._types.push(new ProjectileAddon());
    this._types.push(new JumpStrengthAddon());
    this._types.push(new VariableTextConnectorAddon());
    this._types.push(new VariableLvlUpAddon());
    this._types.push(new VariableTimeUtilAddon());
    this._types.push(new VariableAddonShareAddon());
    this._types.push(new VariableAddonImportAddon());
    this._types.push(new VariableLeaderboardAddon());
    this._types.push(new VariableFxHealthPointsAddon());
    this._types.push(new VariableFxProgressBarAddon());
    this._types.push(new VariableFxLevellingProgressAddon());
    this._types.push(new VariableFxStatusBarAddon());
    this._types.push(new VariableFxBossBarAddon());
    this._types.push(new VariableFxNumberDisplayAddon());
    this._types.push(new GlobalPlaceholderAddon());
    this._types.push(new AchievementEnablerAddon());
    this._types.push(new VariablesWebApiAddon());
    this._types.push(new LinkSpeakerAddon());
    this._types.push(new ContextMenuAddon());
  }
  getElementByCode(code) {
    for (let addonType of this._types) if (addonType.code === code) return addonType;
    return null;
  }
  getKey() {
    return "addon";
  }
  acceptTriggerable(triggerable) {
    return triggerable instanceof AddonDefinition;
  }
};
