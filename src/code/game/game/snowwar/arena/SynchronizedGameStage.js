var SynchronizedGameStage = class extends DefaultGameStage {
  static {
    __name(this, "SynchronizedGameStage");
  }
  _gameObjects = new HabboMap();
  _gameObjectsToBeDeleted = [];
  _removedGameObjects = [];
  dispose() {
    super.dispose();
    for (let e of this._gameObjects.getValues()) e.dispose();
    this._gameObjects.dispose();
    this._gameObjects = null;
    this._gameObjectsToBeDeleted = [];
    this._removedGameObjects = [];
  }
  addGameObject(e, t) {
    this._gameObjects.add(e, t);
    t.isActive = true;
  }
  addInactiveGameObject(e, t) {
    this._gameObjects.add(e, t);
    t.isActive = false;
  }
  addGameObjectById(e, t) {
    this._gameObjects.add(e, t);
    t.isActive = true;
    if (t.gameObjectId !== e) throw new Error(`Could not add gameobject with id:${String(e)}`);
  }
  removeGameObject(e) {
    let t = this._gameObjects.remove(e);
    if (t != null) {
      t.onRemove();
      this._removedGameObjects.push(t);
    }
  }
  removeAllGameObjects() {
    for (let e of this._gameObjects.getValues()) {
      e.onRemove();
      this._removedGameObjects.push(e);
    }
    this._gameObjects = new HabboMap();
  }
  putGameObjectOnDeleteList(e) {
    if (e != null) {
      this._gameObjectsToBeDeleted.push(e);
      e.isActive = false;
    }
  }
  getGameObject(e) {
    return this._gameObjects.getValue(e) ?? null;
  }
  getGameObjects() {
    return this._gameObjects.getValues();
  }
  subturn() {
    for (let e of this._gameObjects.getValues()) e.subturn(this);
    if (this._gameObjectsToBeDeleted.length > 0) {
      for (let e of this._gameObjectsToBeDeleted) this.removeGameObject(e.gameObjectId);
      this._gameObjectsToBeDeleted = [];
    }
  }
  calculateChecksum(e) {
    let t = QuickRandom.iterateSeed(e);
    for (let r of this._gameObjects.getValues()) {
      if (r.isGhost && r instanceof HumanGameObject) {
        r.addGhostLocation(e);
        continue;
      }
      if (!r.isActive || r.isGhost) continue;
      let a = 1;
      let s = r.numberOfVariables;
      for (let o = 0; o < s; o++) {
        t += r.getVariable(o) * a;
        a++;
      }
    }
    return t;
  }
  countActiveObjects(e) {
    let t = 0;
    for (let r of this._gameObjects.getValues())
      if (r.isActive) {
        t++;
      }
  }
  resetRemovedGameObjects() {
    let e = this._removedGameObjects;
    this._removedGameObjects = [];
    return e;
  }
};
