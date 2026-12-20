var HumanGameObjectData = class HumanGameObjectData extends SnowWarGameObjectData {
  static {
    __name(this, "HumanGameObjectData");
  }
  static NUMBER_OF_VARIABLES = 19;
  _name = "";
  _mission = "";
  _figure = "";
  _sex = "";
  get name() {
    return this._name;
  }
  get mission() {
    return this._mission;
  }
  get figure() {
    return this._figure;
  }
  get sex() {
    return this._sex;
  }
  constructor(objectType, objectId) {
    super(objectType, objectId);
  }
  parse(wrapper) {
    this.parseVariables(wrapper, HumanGameObjectData.NUMBER_OF_VARIABLES);
    this._name = wrapper.readString();
    this._mission = wrapper.readString();
    this._figure = wrapper.readString();
    this._sex = wrapper.readString();
  }
  get currentLocationX() {
    return this.getVariable(2);
  }
  get currentLocationY() {
    return this.getVariable(3);
  }
  get currentTileX() {
    return this.getVariable(4);
  }
  get currentTileY() {
    return this.getVariable(5);
  }
  get bodyDirection() {
    return this.getVariable(6);
  }
  get hitPoints() {
    return this.getVariable(7);
  }
  get snowBallCount() {
    return this.getVariable(8);
  }
  get isBot() {
    return this.getVariable(9);
  }
  get activityTimer() {
    return this.getVariable(10);
  }
  get activityState() {
    return this.getVariable(11);
  }
  get nextTileX() {
    return this.getVariable(12);
  }
  get nextTileY() {
    return this.getVariable(13);
  }
  get moveTargetX() {
    return this.getVariable(14);
  }
  get moveTargetY() {
    return this.getVariable(15);
  }
  get score() {
    return this.getVariable(16);
  }
  get team() {
    return this.getVariable(17);
  }
  get userId() {
    return this.getVariable(18);
  }
};
SnowWarGameObjectData.register(SnowWarGameObjectData.OBJECT_TYPE_HUMAN, HumanGameObjectData);
