var ConditionTypes = class {
  static {
    __name(this, "ConditionTypes");
  }
  _types = [];
  constructor() {
    this._types.push(new TriggererIsOnFurni());
    this._types.push(new FurnisHaveAvatars());
    this._types.push(new FurnisHaveNoAvatars());
    this._types.push(new StatesMatch());
    this._types.push(new TimeElapsedMore());
    this._types.push(new TimeElapsedLess());
    this._types.push(new UserCountIn());
    this._types.push(new ActorIsInTeam());
    this._types.push(new HasStackedFurnis());
    this._types.push(new StuffTypeMatches());
    this._types.push(new ActorIsGroupMember());
    this._types.push(new ActorIsWearingBadge());
    this._types.push(new ActorIsWearingEffect());
    this._types.push(new DontHaveStackedFurnis());
    this._types.push(new DateRangeActive());
    this._types.push(new ActorHasHandItem());
    this._types.push(new TriggererMatches());
    this._types.push(new TimeMatches());
    this._types.push(new DateMatches());
    this._types.push(new TeamIsWinning());
    this._types.push(new ActorIsPerformingAction());
    this._types.push(new TeamHasScore());
    this._types.push(new ClockTimeMatches());
    this._types.push(new FurniHasAltitude());
    this._types.push(new ActorFacingDirection());
    this._types.push(new InputSourceQuantity());
    this._types.push(new CanPerformMove());
    this._types.push(new HasVariable());
    this._types.push(new VariableValue());
    this._types.push(new VariableAge());
    this._types.push(new LevelMatches());
    this._types.push(new ChestHasAmount());
    this._types.push(new ChestHasItemTypes());
    this._types.push(new ActorIsInPlayTest());
    this._types.push(new WiredUIIsOpen());
    this._types.push(new UserEffectMatches());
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
    return triggerable instanceof ConditionDefinition;
  }
  getKey() {
    return "condition";
  }
};
