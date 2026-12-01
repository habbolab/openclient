var HumanJoinedGameEvent = class extends SnowWarGameEvent {
  constructor(t, r) {
    super();
    this._data = t;
    this._engine = r;
  }
  static {
    __name(this, "HumanJoinedGameEvent");
  }
  apply(t) {
    if (!(t instanceof SnowWarGameStage) || this._engine == null || t.getGameObject(this._data.id) != null) return;
    let r = t.getTileAt(this._data.currentTileX, this._data.currentTileY);
    if (r == null || !r.canMoveTo(null)) return;
    let a = new HumanGameObject(t, this._data, false, this._engine);
    t.addGameObjectById(this._data.id, a);
  }
  dispose() {
    super.dispose();
    this._engine = null;
  }
};
