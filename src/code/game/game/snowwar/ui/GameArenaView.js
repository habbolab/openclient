var GameArenaView = class GameArenaView {
  constructor(gameEngine) {
    this._gameEngine = gameEngine;
    this._gameEngine.roomEngine?.addObjectUpdateCategory(RoomObjectCategoryEnum.SNOW_SPLASH);
  }
  static {
    __name(this, "GameArenaView");
  }
  static GAME_ROOM_ID = 1;
  static TILE_CURSOR_STATE_TEAM_1 = 3;
  static TILE_CURSOR_STATE_TEAM_2 = 2;
  static TILE_CURSOR_STATE_TEAM_3 = 4;
  static TILE_CURSOR_STATE_TEAM_4 = 5;
  static EFFECT_RED_TEAM = 95;
  static EFFECT_BLUE_TEAM = 96;
  static EFFECT_CROSSHAIR = 98;
  static SPLASH_LIFE_SPAN_TIME = 500;
  _addedHumanIds = [];
  _addedSnowballIds = [];
  _snowSplashes = [];
  _keyboardControl = null;
  _previewerDisposed = false;
  _snowWarUI = null;
  _walkSoundPlaying = false;
  _displayStage = null;
  _modifierKeyDown = false;
  _snowmanFurniIds = new Set();
  _backgroundFurniId = null;
  _pendingFuseObjects = new Map();
  _floorItemIds = new Set();
  dispose() {
    this._gameEngine.roomEngine?.disposeRoom(GameArenaView.GAME_ROOM_ID);
    this._gameEngine.roomEngine?.removeObjectUpdateCategory(RoomObjectCategoryEnum.SNOW_SPLASH);
    this._keyboardControl?.dispose();
    this._keyboardControl = null;
    if (this._displayStage != null) {
      this._displayStage.removeEventListener(FlashMouseEvent.MOUSE_MOVE, this.onMouseMove);
      this._displayStage = null;
    }
    this._addedHumanIds = [];
    this._addedSnowballIds = [];
    this._snowSplashes = [];
    this._pendingFuseObjects.clear();
    this._floorItemIds.clear();
    this._snowmanFurniIds.clear();
    this._backgroundFurniId = null;
    this._snowWarUI?.dispose();
    this._snowWarUI = null;
    this._previewerDisposed = true;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get hasPendingFuseObjects() {
    return this._pendingFuseObjects.size > 0;
  }
  init() {
    this._gameEngine.roomEngine.isGameMode = true;
    let currentStage = this._gameEngine.gameArena?.getCurrentStage();
    let gameLevelData = currentStage?.gameLevelData ?? null;
    let tiles = currentStage?.getTiles() ?? [];
    if (currentStage == null || gameLevelData == null) return;
    let roomPlaneParser = new RoomPlaneParser();
    roomPlaneParser.initializeTileMap(gameLevelData.width, gameLevelData.height);
    for (let i = 0; i < gameLevelData.height; i++)
      for (let j = 0; j < gameLevelData.width; j++)
        roomPlaneParser.setTileHeight(j, i, tiles[i]?.[j] == null ? RoomPlaneParser.TILE_HOLE : 0);
    roomPlaneParser.initializeFromTileData();
    this._gameEngine.roomEngine?.initializeRoom(GameArenaView.GAME_ROOM_ID, roomPlaneParser.getXML());
    this._gameEngine.roomEngine?.updateObjectRoomVisibilities(GameArenaView.GAME_ROOM_ID, false);
    roomPlaneParser.dispose();
    let stageLevelData = currentStage.gameLevelData;
    if (stageLevelData != null) {
      for (let fuseObject of stageLevelData.fuseObjects) this.addFuseObject(fuseObject);
      if (this._gameEngine.roomUI != null) {
        this._gameEngine.roomUI.visible = false;
      }
      this._displayStage = this._gameEngine.context?.displayObjectContainer_?.stage ?? null;
      this._displayStage?.addEventListener(FlashMouseEvent.MOUSE_MOVE, this.onMouseMove);
    }
  }
  initGameUI(countDown) {
    this._snowWarUI = new SnowWarUI(this._gameEngine);
    this._snowWarUI.init();
    this.initCountDown();
  }
  removeGameUI() {
    this._snowWarUI?.dispose();
    this._snowWarUI = null;
  }
  update(deltaTime, isFirstSubTurn = false) {
    this.addPendingFuseObjects();
    if (isFirstSubTurn && this._keyboardControl != null) {
      let direction = this._keyboardControl.direction;
      let gameObject = this._gameEngine.gameArena?.getCurrentStage().getGameObject(this._gameEngine.ownId);
      if (direction != null && gameObject != null) {
        let tileX = gameObject.currentLocation.x / Tile.TILE_WIDTH;
        let tileY = gameObject.currentLocation.y / Tile.TILE_WIDTH;
        tileX += direction.getUnitVectorXcomponent() * 2;
        tileY += direction.getUnitVectorYcomponent() * 2;
        this._gameEngine.moveOwnAvatarTo(tileX, tileY);
      }
    }
    let now = Date.now();
    let currentStage = this._gameEngine.gameArena?.getCurrentStage() ?? null;
    for (let removedObject of currentStage?.resetRemovedGameObjects() ?? []) {
      let gameObjectId = removedObject.gameObjectId;
      let index = this._addedHumanIds.indexOf(gameObjectId);
      if (index > -1) {
        this._gameEngine.roomEngine?.disposeObjectUser(GameArenaView.GAME_ROOM_ID, gameObjectId);
        this._addedHumanIds.splice(index, 1);
      }
      let snowballIndex = this._addedSnowballIds.indexOf(gameObjectId);
      if (snowballIndex > -1) {
        let location =
          this._gameEngine.roomEngine
            ?.getRoomObject(GameArenaView.GAME_ROOM_ID, gameObjectId, RoomObjectCategoryEnum.SNOWBALL)
            ?.getLocation() ?? null;
        this._gameEngine.roomEngine?.disposeObjectSnowWar(
          GameArenaView.GAME_ROOM_ID,
          gameObjectId,
          RoomObjectCategoryEnum.SNOWBALL,
        );
        this._addedSnowballIds.splice(snowballIndex, 1);
        if (!removedObject.isActive && location != null) {
          this._gameEngine.roomEngine?.addObjectSnowWar(
            GameArenaView.GAME_ROOM_ID,
            gameObjectId,
            location,
            RoomObjectCategoryEnum.SNOW_SPLASH,
          );
          this._snowSplashes.push({ id: gameObjectId, time: now, category: RoomObjectCategoryEnum.SNOW_SPLASH });
        }
      }
    }
    for (let i = this._snowSplashes.length - 1; i > -1; i--) {
      let splash = this._snowSplashes[i];
      if (now - splash.time >= GameArenaView.SPLASH_LIFE_SPAN_TIME) {
        this._gameEngine.roomEngine?.disposeObjectSnowWar(GameArenaView.GAME_ROOM_ID, splash.id, splash.category);
        this._snowSplashes.splice(i, 1);
      }
    }
    let gameObjects = this._gameEngine.gameArena?.getCurrentStage().getGameObjects();
    let walking = false;
    for (let gameObject of gameObjects ?? []) {
      if (gameObject instanceof HumanGameObject) {
        let isRunning = gameObject.posture === AvatarAction.POSTURE_SNOWWAR_RUN;
        walking = walking || isRunning;
        this.updateHumanGameObject(gameObject);
        if (gameObject.gameObjectId === this._gameEngine.ownId) {
          let pulseInterval = this._gameEngine.gameArena?.getExtension()?.getPulseInterval() ?? 0;
          if (this._snowWarUI != null) {
            this._snowWarUI.timer =
              this._gameEngine.stageLength - Math.trunc((this._gameEngine.currentSubTurn * pulseInterval) / 1e3);
            this._snowWarUI.ownScore = gameObject.score;
            this._snowWarUI.snowballs = gameObject.snowballs;
            this._snowWarUI.hitPoints = gameObject.hitPoints;
          }
        }
      }
      if (gameObject instanceof SnowBallGameObject) {
        this.updateSnowballGameObject(gameObject);
      }
      if (gameObject instanceof SnowballMachineGameObject) {
        this.updateSnowballMachineGameObject(gameObject);
      }
      if (gameObject instanceof SnowballPileGameObject) {
        this.updateSnowballPileGameObject(gameObject);
      }
      if (gameObject instanceof TreeGameObject) {
        this.updateTreeGameObject(gameObject);
      }
    }
    let snowmanObjective = currentStage instanceof SnowWarGameStage ? currentStage.snowmanObjective : null;
    for (let furniId of this._snowmanFurniIds) {
      let visualization = this._gameEngine.roomEngine
        ?.getRoomObject(GameArenaView.GAME_ROOM_ID, furniId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE)
        ?.getVisualization();
      if (visualization instanceof FurnitureVisualization) {
        visualization.forcedScale = 64;
      }
    }
    let visualization = (
      this._backgroundFurniId == null
        ? null
        : this._gameEngine.roomEngine?.getRoomObject(
            GameArenaView.GAME_ROOM_ID,
            this._backgroundFurniId,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          )
    )?.getVisualization();
    if (visualization instanceof FurnitureRoomBackgroundVisualization) {
      visualization.useScaleAsSize = true;
    }
    this._snowWarUI?.updateSnowmanObjective(snowmanObjective);
    this._snowWarUI?.update(deltaTime);
    if (walking && !this._walkSoundPlaying) {
      this._walkSoundPlaying = true;
      SnowWarEngine.playSound(HabboSoundTypesEnum.GAMES_SW_WALK, Number.MAX_SAFE_INTEGER);
    } else {
      if (!walking && this._walkSoundPlaying) {
        this._walkSoundPlaying = false;
        SnowWarEngine.stopSound(HabboSoundTypesEnum.GAMES_SW_WALK);
      }
    }
    let currentPlayer = this._gameEngine.getCurrentPlayer();
    if (currentPlayer != null) {
      this._gameEngine.roomEngine?.updateObjectUserEffect(
        GameArenaView.GAME_ROOM_ID,
        currentPlayer.gameObjectId,
        currentPlayer.team === 1 ? GameArenaView.EFFECT_BLUE_TEAM : GameArenaView.EFFECT_RED_TEAM,
      );
    }
  }
  addPendingFuseObjects() {
    if (!this._previewerDisposed)
      for (let fuseObject of this._pendingFuseObjects.values()) this.addFuseObject(fuseObject);
  }
  showChecksumError(color) {
    this._snowWarUI?.showChecksumError(color);
  }
  updateTileCursor(teamId) {
    let cursorState = 0;
    switch (teamId) {
      case 1:
        cursorState = GameArenaView.TILE_CURSOR_STATE_TEAM_1;
        break;
      case 2:
        cursorState = GameArenaView.TILE_CURSOR_STATE_TEAM_2;
        break;
      case 3:
        cursorState = GameArenaView.TILE_CURSOR_STATE_TEAM_3;
        break;
      case 4:
        cursorState = GameArenaView.TILE_CURSOR_STATE_TEAM_4;
        break;
    }
    this._gameEngine.roomEngine?.setTileCursorState(GameArenaView.GAME_ROOM_ID, cursorState);
  }
  stopWaitingForSnowball() {
    this._snowWarUI?.stopWaitingForSnowball();
  }
  startWaitingForSnowball() {
    this._snowWarUI?.startWaitingForSnowball();
  }
  flashOwnScore(positive) {
    this._snowWarUI?.flashOwnScore(positive);
  }
  addFuseObject(fuseObject) {
    if (this._previewerDisposed || this._floorItemIds.has(fuseObject.id)) return;
    let height = fuseObject.altitude / Tile.TILE_HALFWIDTH;
    let vector3d = new Vector3d(fuseObject.x, fuseObject.y, height);
    let vector3d2 = new Vector3d(fuseObject.direction * 45);
    let furnitureTypeId = this._gameEngine.roomEngine?.getFurnitureTypeId(fuseObject.name) ?? -1;
    this._pendingFuseObjects.set(fuseObject.id, fuseObject);
    if (furnitureTypeId < 0) return;
    let stuffData = fuseObject.stuffData;
    let state = 0;
    let parsedState =
      fuseObject.stuffData != null ? Number.parseInt(fuseObject.stuffData.getLegacyString(), 10) : Number.NaN;
    if (!Number.isNaN(parsedState)) {
      state = parsedState;
    }
    if (
      this._gameEngine.roomEngine?.addObjectFurniture(
        GameArenaView.GAME_ROOM_ID,
        fuseObject.id,
        furnitureTypeId,
        vector3d,
        vector3d2,
        state,
        stuffData,
      )
    ) {
      this._pendingFuseObjects.delete(fuseObject.id);
      this._floorItemIds.add(fuseObject.id);
      if (this._gameEngine.gameMode === 2 && fuseObject.name === "xmas_c18_snowman") {
        this._snowmanFurniIds.add(fuseObject.id);
      } else {
        if (this._gameEngine.gameMode === 2 && fuseObject.name === "ads_background") {
          this._backgroundFurniId = fuseObject.id;
        }
      }
    }
  }
  onMouseMove = __name((mouseEvent) => {
    this._modifierKeyDown = mouseEvent.altKey || mouseEvent.shiftKey;
    this._modifierKeyDown;
  }, "onMouseMove");
  initCountDown() {
    this._snowWarUI?.initCounter();
    this._snowWarUI?.update(1e3);
  }
  updateHumanGameObject(humanGameObject) {
    let tileX = humanGameObject.currentLocation.x / Tile.TILE_WIDTH;
    let tileY = humanGameObject.currentLocation.y / Tile.TILE_WIDTH;
    let gameObjectId = humanGameObject.gameObjectId;
    let bodyDirection = humanGameObject.getBodyDirection();
    let direction360 = Direction360.direction8ToDirection360Value(Direction8.getDirection8(bodyDirection));
    let vector3d = new Vector3d(direction360, 0, 0);
    if (this._addedHumanIds.indexOf(gameObjectId) === -1) {
      let figureContainer = this._gameEngine.avatarManager?.createFigureContainer(humanGameObject.figure);
      if (figureContainer == null) return;
      switch (humanGameObject.team) {
        case 1:
          figureContainer.updatePart("ch", 2e4, [1]);
          break;
        case 2:
          figureContainer.updatePart("ch", 20001, [1]);
          break;
        default:
          figureContainer.updatePart("ch", 2e4, [1]);
          break;
      }
      switch (
        (figureContainer.removePart(AvatarFigurePartType.COAT_CHEST),
        this._gameEngine.roomEngine?.addObjectUser(
          GameArenaView.GAME_ROOM_ID,
          gameObjectId,
          new Vector3d(tileX, tileY, 0),
          vector3d,
          direction360,
          1,
          figureContainer.getFigureString(),
        ),
        this._gameEngine.roomEngine?.updateObjectUserPosture(GameArenaView.GAME_ROOM_ID, gameObjectId, "std"),
        this._gameEngine.roomEngine?.updateObjectUserAction(
          GameArenaView.GAME_ROOM_ID,
          gameObjectId,
          RoomObjectVariableEnum.AVATAR_IS_PLAYING_GAME,
          1,
        ),
        this._addedHumanIds.push(gameObjectId),
        humanGameObject.visualizationMode)
      ) {
        case SnowWarViewMode.GHOST:
          this.visualizeAsGhost(this.getRoomUserObject(gameObjectId));
          break;
        case SnowWarViewMode.INVISIBLE:
          this.hideVisualization(this.getRoomUserObject(gameObjectId));
          break;
      }
    } else {
      this._gameEngine.roomEngine?.updateObjectUser(
        GameArenaView.GAME_ROOM_ID,
        gameObjectId,
        new Vector3d(tileX, tileY, 0),
        new Vector3d(tileX, tileY, 0),
        false,
        0,
        vector3d,
        direction360,
      );
      this._gameEngine.roomEngine?.updateObjectUserPosture(
        GameArenaView.GAME_ROOM_ID,
        gameObjectId,
        humanGameObject.posture,
        humanGameObject.isDefeatedBot ? AvatarAction.SNOWWAR_DIE_HOLD_PARAMETER : "",
      );
      let isAlive =
        humanGameObject.posture !== AvatarAction.POSTURE_SNOWWAR_DIE_BACK &&
        humanGameObject.posture !== AvatarAction.POSTURE_SNOWWAR_DIE_FRONT;
      this._gameEngine.roomEngine?.updateObjectUserAction(
        GameArenaView.GAME_ROOM_ID,
        gameObjectId,
        RoomObjectVariableEnum.AVATAR_IS_PLAYING_GAME,
        Number(isAlive),
      );
    }
    let roomUserObject = this.getRoomUserObject(gameObjectId);
    if (roomUserObject != null) {
      let visualization = roomUserObject.getVisualization();
      if (visualization?.getSprite(0) != null) {
        visualization.getSprite(0).alpha = humanGameObject.invincible ? 100 : 255;
      }
      let currentPlayer = this._gameEngine.getCurrentPlayer();
      if (
        currentPlayer != null &&
        humanGameObject !== currentPlayer &&
        (humanGameObject.team !== currentPlayer.team || (this._gameEngine.gameMode === 1 && !humanGameObject.isGhost))
      ) {
        if (
          this._gameEngine.roomEngine?.playerUnderCursor === gameObjectId &&
          !humanGameObject.invincible &&
          !humanGameObject.isStunned()
        ) {
          this._gameEngine.roomEngine?.updateObjectUserEffect(
            GameArenaView.GAME_ROOM_ID,
            gameObjectId,
            GameArenaView.EFFECT_CROSSHAIR,
          );
        } else {
          this._gameEngine.roomEngine?.updateObjectUserEffect(GameArenaView.GAME_ROOM_ID, gameObjectId, 0);
        }
      }
    }
  }
  updateSnowballGameObject(snowBallGameObject) {
    let tileX = snowBallGameObject.location3D.x / Tile.TILE_WIDTH;
    let tileY = snowBallGameObject.location3D.y / Tile.TILE_WIDTH;
    let tileZ = snowBallGameObject.location3D.z / Tile.TILE_HALFWIDTH;
    let vector3d = new Vector3d(tileX, tileY, tileZ);
    let gameObjectId = snowBallGameObject.gameObjectId;
    if (this._addedSnowballIds.indexOf(gameObjectId) === -1) {
      this._gameEngine.roomEngine?.addObjectSnowWar(
        GameArenaView.GAME_ROOM_ID,
        gameObjectId,
        vector3d,
        RoomObjectCategoryEnum.SNOWBALL,
      );
      this._addedSnowballIds.push(gameObjectId);
      return;
    }
    this._gameEngine.roomEngine?.updateObjectSnowWar(
      GameArenaView.GAME_ROOM_ID,
      gameObjectId,
      vector3d,
      RoomObjectCategoryEnum.SNOWBALL,
    );
  }
  updateSnowballMachineGameObject(snowballMachineGameObject) {
    let roomEngine = this._gameEngine.roomEngine;
    let roomObject = roomEngine?.getRoomObject(
      GameArenaView.GAME_ROOM_ID,
      snowballMachineGameObject.fuseObjectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (roomObject != null && roomObject.getState(0) !== snowballMachineGameObject.snowballCount) {
      roomEngine?.updateObjectFurniture(
        GameArenaView.GAME_ROOM_ID,
        snowballMachineGameObject.fuseObjectId,
        null,
        null,
        snowballMachineGameObject.snowballCount,
        null,
      );
      roomObject.setState(snowballMachineGameObject.snowballCount, 0);
    }
  }
  updateSnowballPileGameObject(snowballPileGameObject) {
    let roomEngine = this._gameEngine.roomEngine;
    let roomObject = roomEngine?.getRoomObject(
      GameArenaView.GAME_ROOM_ID,
      snowballPileGameObject.fuseObjectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    let takenSnowballs = snowballPileGameObject.maxSnowballs - snowballPileGameObject.snowballCount;
    if (roomObject != null && roomObject.getState(0) !== takenSnowballs) {
      roomEngine?.updateObjectFurniture(
        GameArenaView.GAME_ROOM_ID,
        snowballPileGameObject.fuseObjectId,
        null,
        null,
        takenSnowballs,
        null,
      );
      roomObject.setState(takenSnowballs, 0);
    }
  }
  updateTreeGameObject(treeGameObject) {
    let roomEngine = this._gameEngine.roomEngine;
    let roomObject = roomEngine?.getRoomObject(
      GameArenaView.GAME_ROOM_ID,
      treeGameObject.fuseObjectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (roomObject != null && roomObject.getState(0) !== treeGameObject.hits) {
      roomEngine?.updateObjectFurniture(
        GameArenaView.GAME_ROOM_ID,
        treeGameObject.fuseObjectId,
        null,
        null,
        treeGameObject.hits,
        null,
      );
      roomObject.setState(treeGameObject.hits, 0);
    }
  }
  getRoomUserObject(gameObjectId) {
    return (
      this._gameEngine.roomEngine?.getRoomObject(
        GameArenaView.GAME_ROOM_ID,
        gameObjectId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
      ) ?? null
    );
  }
  visualizeAsGhost(roomObject) {
    let visualization = roomObject?.getVisualization();
    if (visualization != null)
      for (let i = 0; i < visualization.spriteCount; i++) {
        let sprite = visualization.getSprite(i);
        if (sprite != null) {
          sprite.blendMode = BlendMode.HARDLIGHT;
        }
      }
  }
  hideVisualization(roomObject) {
    let visualization = roomObject?.getVisualization();
    if (visualization != null)
      for (let i = 0; i < visualization.spriteCount; i++) {
        let sprite = visualization.getSprite(i);
        if (sprite != null) {
          sprite.visible = false;
        }
      }
  }
};
