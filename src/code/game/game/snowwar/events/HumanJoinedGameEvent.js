var HumanJoinedGameEvent = class extends SnowWarGameEvent {
  constructor(data, engine) {
    super();
    this._data = data;
    this._engine = engine;
  }
  static {
    __name(this, "HumanJoinedGameEvent");
  }
  apply(synchronizedGameStage) {
    if (
      !(synchronizedGameStage instanceof SnowWarGameStage) ||
      this._engine == null ||
      synchronizedGameStage.getGameObject(this._data.id) != null
    )
      return;
    let tile = synchronizedGameStage.getTileAt(this._data.currentTileX, this._data.currentTileY);
    if (tile == null || !tile.canMoveTo(null)) return;
    let humanGameObject = new HumanGameObject(synchronizedGameStage, this._data, false, this._engine);
    synchronizedGameStage.addGameObjectById(this._data.id, humanGameObject);
  }
  dispose() {
    super.dispose();
    this._engine = null;
  }
};
