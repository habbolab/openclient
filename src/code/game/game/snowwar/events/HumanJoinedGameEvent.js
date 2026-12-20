var HumanJoinedGameEvent = class extends SnowWarGameEvent {
  constructor(data, engine) {
    super();
    this._data = data;
    this._engine = engine;
  }
  static {
    __name(this, "HumanJoinedGameEvent");
  }
  apply(t) {
    if (!(t instanceof SnowWarGameStage) || this._engine == null || t.getGameObject(this._data.id) != null) return;
    let r = t.getTileAt(this._data.currentTileX, this._data.currentTileY);
    if (r == null || !r.canMoveTo(null)) return;
    let humanGameObject = new HumanGameObject(t, this._data, false, this._engine);
    t.addGameObjectById(this._data.id, humanGameObject);
  }
  dispose() {
    super.dispose();
    this._engine = null;
  }
};
