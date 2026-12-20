var SnowballMachineGameObject = class SnowballMachineGameObject extends SnowballGivingGameObject {
  static {
    __name(this, "SnowballMachineGameObject");
  }
  static BOUNDING_DATA = [1200];
  _maxSnowballs;
  _currentDirection;
  constructor(snowballMachineGameObjectData, snowWarGameStage) {
    super(
      snowballMachineGameObjectData.id,
      snowballMachineGameObjectData.snowballCount,
      snowWarGameStage.getTileAt(
        Tile.convertToTileX(snowballMachineGameObjectData.locationX3D),
        Tile.convertToTileY(snowballMachineGameObjectData.locationY3D),
      ),
      snowballMachineGameObjectData.fuseObjectId,
    );
    this._maxSnowballs = snowballMachineGameObjectData.maxSnowballs;
    this._currentDirection = Direction8.getDirection8(snowballMachineGameObjectData.direction);
    snowWarGameStage.addGameObjectToTile(this);
  }
  dispose() {
    super.dispose();
    this._currentDirection = null;
  }
  get numberOfVariables() {
    return SnowballMachineGameObjectData.NUMBER_OF_VARIABLES;
  }
  getVariable(variableIndex) {
    switch (variableIndex) {
      case 0:
        return SnowWarGameObjectData.OBJECT_TYPE_SNOWBALL_MACHINE;
      case 1:
        return this._gameObjectId;
      case 2:
        return this._currentTile.location.x;
      case 3:
        return this._currentTile.location.y;
      case 4:
        return this._currentDirection.intValue();
      case 5:
        return this._maxSnowballs;
      case 6:
        return this._snowballCount;
      case 7:
        return this._fuseObjectId;
      default:
        throw new Error(`No such variable:${String(variableIndex)}`);
    }
  }
  get boundingData() {
    return SnowballMachineGameObject.BOUNDING_DATA;
  }
  createSnowball() {
    if (this._snowballCount < this._maxSnowballs) {
      this._snowballCount++;
    }
  }
};
