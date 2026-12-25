var SynchronizedGameStage = class extends DefaultGameStage {
  static {
    __name(this, "SynchronizedGameStage");
  }
  _gameObjects = new HabboMap();
  _gameObjectsToBeDeleted = [];
  _removedGameObjects = [];
  dispose() {
    super.dispose();
    for (let gameObject of this._gameObjects.getValues()) gameObject.dispose();
    this._gameObjects.dispose();
    this._gameObjects = null;
    this._gameObjectsToBeDeleted = [];
    this._removedGameObjects = [];
  }
  addGameObject(gameObjectId, synchronizedGameObject) {
    this._gameObjects.add(gameObjectId, synchronizedGameObject);
    synchronizedGameObject.isActive = true;
  }
  addInactiveGameObject(gameObjectId, synchronizedGameObject) {
    this._gameObjects.add(gameObjectId, synchronizedGameObject);
    synchronizedGameObject.isActive = false;
  }
  addGameObjectById(gameObjectId, synchronizedGameObject) {
    this._gameObjects.add(gameObjectId, synchronizedGameObject);
    synchronizedGameObject.isActive = true;
    if (synchronizedGameObject.gameObjectId !== gameObjectId)
      throw new Error(`Could not add gameobject with id:${String(gameObjectId)}`);
  }
  removeGameObject(gameObjectId) {
    let removedGameObject = this._gameObjects.remove(gameObjectId);
    if (removedGameObject != null) {
      removedGameObject.onRemove();
      this._removedGameObjects.push(removedGameObject);
    }
  }
  removeAllGameObjects() {
    for (let gameObject of this._gameObjects.getValues()) {
      gameObject.onRemove();
      this._removedGameObjects.push(gameObject);
    }
    this._gameObjects = new HabboMap();
  }
  putGameObjectOnDeleteList(synchronizedGameObject) {
    if (synchronizedGameObject != null) {
      this._gameObjectsToBeDeleted.push(synchronizedGameObject);
      synchronizedGameObject.isActive = false;
    }
  }
  getGameObject(gameObjectId) {
    return this._gameObjects.getValue(gameObjectId) ?? null;
  }
  getGameObjects() {
    return this._gameObjects.getValues();
  }
  subturn() {
    for (let gameObject of this._gameObjects.getValues()) gameObject.subturn(this);
    if (this._gameObjectsToBeDeleted.length > 0) {
      for (let gameObject of this._gameObjectsToBeDeleted) this.removeGameObject(gameObject.gameObjectId);
      this._gameObjectsToBeDeleted = [];
    }
  }
  calculateChecksum(turn) {
    let checksum = QuickRandom.iterateSeed(turn);
    for (let gameObject of this._gameObjects.getValues()) {
      if (gameObject.isGhost && gameObject instanceof HumanGameObject) {
        gameObject.addGhostLocation(turn);
        continue;
      }
      if (!gameObject.isActive || gameObject.isGhost) continue;
      let weight = 1;
      let numberOfVariables = gameObject.numberOfVariables;
      for (let i = 0; i < numberOfVariables; i++) {
        checksum += gameObject.getVariable(i) * weight;
        weight++;
      }
    }
    return checksum;
  }
  countActiveObjects(unused) {
    let activeCount = 0;
    for (let gameObject of this._gameObjects.getValues())
      if (gameObject.isActive) {
        activeCount++;
      }
  }
  resetRemovedGameObjects() {
    let removedGameObjects = this._removedGameObjects;
    this._removedGameObjects = [];
    return removedGameObjects;
  }
};
