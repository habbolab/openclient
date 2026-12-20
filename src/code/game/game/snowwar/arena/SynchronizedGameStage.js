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
  addGameObject(e, synchronizedGameObject) {
    this._gameObjects.add(e, synchronizedGameObject);
    synchronizedGameObject.isActive = true;
  }
  addInactiveGameObject(e, synchronizedGameObject) {
    this._gameObjects.add(e, synchronizedGameObject);
    synchronizedGameObject.isActive = false;
  }
  addGameObjectById(e, synchronizedGameObject) {
    this._gameObjects.add(e, synchronizedGameObject);
    synchronizedGameObject.isActive = true;
    if (synchronizedGameObject.gameObjectId !== e) throw new Error(`Could not add gameobject with id:${String(e)}`);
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
  putGameObjectOnDeleteList(synchronizedGameObject) {
    if (synchronizedGameObject != null) {
      this._gameObjectsToBeDeleted.push(synchronizedGameObject);
      synchronizedGameObject.isActive = false;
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
      let numberOfVariables = r.numberOfVariables;
      for (let i = 0; i < numberOfVariables; i++) {
        t += r.getVariable(i) * a;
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
    let removedGameObjects = this._removedGameObjects;
    this._removedGameObjects = [];
    return removedGameObjects;
  }
};
