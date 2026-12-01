var GameArenaView = class GameArenaView {
  constructor(e) {
    this._gameEngine = e;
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
    let e = this._gameEngine.gameArena?.getCurrentStage();
    let t = e?.gameLevelData ?? null;
    let r = e?.getTiles() ?? [];
    if (e == null || t == null) return;
    let a = new RoomPlaneParser();
    a.initializeTileMap(t.width, t.height);
    for (let o = 0; o < t.height; o++)
      for (let d = 0; d < t.width; d++) a.setTileHeight(d, o, r[o]?.[d] == null ? RoomPlaneParser.TILE_HOLE : 0);
    a.initializeFromTileData();
    this._gameEngine.roomEngine?.initializeRoom(GameArenaView.GAME_ROOM_ID, a.getXML());
    this._gameEngine.roomEngine?.updateObjectRoomVisibilities(GameArenaView.GAME_ROOM_ID, false);
    a.dispose();
    let s = e.gameLevelData;
    if (s != null) {
      for (let o of s.fuseObjects) this.addFuseObject(o);
      if (this._gameEngine.roomUI != null) {
        this._gameEngine.roomUI.visible = false;
      }
      this._displayStage = this._gameEngine.context?.displayObjectContainer_?.stage ?? null;
      this._displayStage?.addEventListener(FlashMouseEvent.MOUSE_MOVE, this.onMouseMove);
    }
  }
  initGameUI(e) {
    this._snowWarUI = new SnowWarUI(this._gameEngine);
    this._snowWarUI.init();
    this.initCountDown();
  }
  removeGameUI() {
    this._snowWarUI?.dispose();
    this._snowWarUI = null;
  }
  update(e, t = false) {
    this.addPendingFuseObjects();
    if (t && this._keyboardControl != null) {
      let b = this._keyboardControl.direction;
      let _ = this._gameEngine.gameArena?.getCurrentStage().getGameObject(this._gameEngine.ownId);
      if (b != null && _ != null) {
        let u = _.currentLocation.x / Tile.TILE_WIDTH;
        let p = _.currentLocation.y / Tile.TILE_WIDTH;
        u += b.getUnitVectorXcomponent() * 2;
        p += b.getUnitVectorYcomponent() * 2;
        this._gameEngine.moveOwnAvatarTo(u, p);
      }
    }
    let r = Date.now();
    let a = this._gameEngine.gameArena?.getCurrentStage() ?? null;
    for (let b of a?.resetRemovedGameObjects() ?? []) {
      let _ = b.gameObjectId;
      let u = this._addedHumanIds.indexOf(_);
      if (u > -1) {
        this._gameEngine.roomEngine?.disposeObjectUser(GameArenaView.GAME_ROOM_ID, _);
        this._addedHumanIds.splice(u, 1);
      }
      let p = this._addedSnowballIds.indexOf(_);
      if (p > -1) {
        let v =
          this._gameEngine.roomEngine
            ?.getRoomObject(GameArenaView.GAME_ROOM_ID, _, RoomObjectCategoryEnum.SNOWBALL)
            ?.getLocation() ?? null;
        this._gameEngine.roomEngine?.disposeObjectSnowWar(
          GameArenaView.GAME_ROOM_ID,
          _,
          RoomObjectCategoryEnum.SNOWBALL,
        );
        this._addedSnowballIds.splice(p, 1);
        if (!b.isActive && v != null) {
          this._gameEngine.roomEngine?.addObjectSnowWar(
            GameArenaView.GAME_ROOM_ID,
            _,
            v,
            RoomObjectCategoryEnum.SNOW_SPLASH,
          );
          this._snowSplashes.push({ id: _, time: r, category: RoomObjectCategoryEnum.SNOW_SPLASH });
        }
      }
    }
    for (let b = this._snowSplashes.length - 1; b > -1; b--) {
      let _ = this._snowSplashes[b];
      if (r - _.time >= GameArenaView.SPLASH_LIFE_SPAN_TIME) {
        this._gameEngine.roomEngine?.disposeObjectSnowWar(GameArenaView.GAME_ROOM_ID, _.id, _.category);
        this._snowSplashes.splice(b, 1);
      }
    }
    let s = this._gameEngine.gameArena?.getCurrentStage().getGameObjects();
    let o = false;
    for (let b of s ?? []) {
      if (b instanceof HumanGameObject) {
        let _ = b.posture === AvatarAction.POSTURE_SNOWWAR_RUN;
        o = o || _;
        this.updateHumanGameObject(b);
        if (b.gameObjectId === this._gameEngine.ownId) {
          let u = this._gameEngine.gameArena?.getExtension()?.getPulseInterval() ?? 0;
          if (this._snowWarUI != null) {
            this._snowWarUI.timer =
              this._gameEngine.stageLength - Math.trunc((this._gameEngine.currentSubTurn * u) / 1e3);
            this._snowWarUI.ownScore = b.score;
            this._snowWarUI.snowballs = b.snowballs;
            this._snowWarUI.hitPoints = b.hitPoints;
          }
        }
      }
      if (b instanceof SnowBallGameObject) {
        this.updateSnowballGameObject(b);
      }
      if (b instanceof SnowballMachineGameObject) {
        this.updateSnowballMachineGameObject(b);
      }
      if (b instanceof SnowballPileGameObject) {
        this.updateSnowballPileGameObject(b);
      }
      if (b instanceof TreeGameObject) {
        this.updateTreeGameObject(b);
      }
    }
    let d = a instanceof SnowWarGameStage ? a.snowmanObjective : null;
    for (let b of this._snowmanFurniIds) {
      let u = this._gameEngine.roomEngine
        ?.getRoomObject(GameArenaView.GAME_ROOM_ID, b, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE)
        ?.getVisualization();
      if (u instanceof FurnitureVisualization) {
        u.forcedScale = 64;
      }
    }
    let f = (
      this._backgroundFurniId == null
        ? null
        : this._gameEngine.roomEngine?.getRoomObject(
            GameArenaView.GAME_ROOM_ID,
            this._backgroundFurniId,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          )
    )?.getVisualization();
    if (f instanceof FurnitureRoomBackgroundVisualization) {
      f.useScaleAsSize = true;
    }
    this._snowWarUI?.updateSnowmanObjective(d);
    this._snowWarUI?.update(e);
    if (o && !this._walkSoundPlaying) {
      this._walkSoundPlaying = true;
      SnowWarEngine.playSound(HabboSoundTypesEnum.GAMES_SW_WALK, Number.MAX_SAFE_INTEGER);
    } else {
      if (!o && this._walkSoundPlaying) {
        this._walkSoundPlaying = false;
        SnowWarEngine.stopSound(HabboSoundTypesEnum.GAMES_SW_WALK);
      }
    }
    let l = this._gameEngine.getCurrentPlayer();
    if (l != null) {
      this._gameEngine.roomEngine?.updateObjectUserEffect(
        GameArenaView.GAME_ROOM_ID,
        l.gameObjectId,
        l.team === 1 ? GameArenaView.EFFECT_BLUE_TEAM : GameArenaView.EFFECT_RED_TEAM,
      );
    }
  }
  addPendingFuseObjects() {
    if (!this._previewerDisposed) for (let e of this._pendingFuseObjects.values()) this.addFuseObject(e);
  }
  showChecksumError(e) {
    this._snowWarUI?.showChecksumError(e);
  }
  updateTileCursor(e) {
    let t = 0;
    switch (e) {
      case 1:
        t = GameArenaView.TILE_CURSOR_STATE_TEAM_1;
        break;
      case 2:
        t = GameArenaView.TILE_CURSOR_STATE_TEAM_2;
        break;
      case 3:
        t = GameArenaView.TILE_CURSOR_STATE_TEAM_3;
        break;
      case 4:
        t = GameArenaView.TILE_CURSOR_STATE_TEAM_4;
        break;
    }
    this._gameEngine.roomEngine?.setTileCursorState(GameArenaView.GAME_ROOM_ID, t);
  }
  stopWaitingForSnowball() {
    this._snowWarUI?.stopWaitingForSnowball();
  }
  startWaitingForSnowball() {
    this._snowWarUI?.startWaitingForSnowball();
  }
  flashOwnScore(e) {
    this._snowWarUI?.flashOwnScore(e);
  }
  addFuseObject(e) {
    if (this._previewerDisposed || this._floorItemIds.has(e.id)) return;
    let t = e.altitude / Tile.TILE_HALFWIDTH;
    let r = new Vector3d(e.x, e.y, t);
    let a = new Vector3d(e.direction * 45);
    let s = this._gameEngine.roomEngine?.getFurnitureTypeId(e.name) ?? -1;
    this._pendingFuseObjects.set(e.id, e);
    if (s < 0) return;
    let o = e.stuffData;
    let d = 0;
    let c = e.stuffData != null ? Number.parseInt(e.stuffData.getLegacyString(), 10) : Number.NaN;
    if (!Number.isNaN(c)) {
      d = c;
    }
    if (this._gameEngine.roomEngine?.addObjectFurniture(GameArenaView.GAME_ROOM_ID, e.id, s, r, a, d, o)) {
      this._pendingFuseObjects.delete(e.id);
      this._floorItemIds.add(e.id);
      if (this._gameEngine.gameMode === 2 && e.name === "xmas_c18_snowman") {
        this._snowmanFurniIds.add(e.id);
      } else {
        if (this._gameEngine.gameMode === 2 && e.name === "ads_background") {
          this._backgroundFurniId = e.id;
        }
      }
    }
  }
  onMouseMove = __name((e) => {
    this._modifierKeyDown = e.altKey || e.shiftKey;
    this._modifierKeyDown;
  }, "onMouseMove");
  initCountDown() {
    this._snowWarUI?.initCounter();
    this._snowWarUI?.update(1e3);
  }
  updateHumanGameObject(e) {
    let t = e.currentLocation.x / Tile.TILE_WIDTH;
    let r = e.currentLocation.y / Tile.TILE_WIDTH;
    let a = e.gameObjectId;
    let s = e.getBodyDirection();
    let o = Direction360.direction8ToDirection360Value(Direction8.getDirection8(s));
    let d = new Vector3d(o, 0, 0);
    if (this._addedHumanIds.indexOf(a) === -1) {
      let f = this._gameEngine.avatarManager?.createFigureContainer(e.figure);
      if (f == null) return;
      switch (e.team) {
        case 1:
          f.updatePart("ch", 2e4, [1]);
          break;
        case 2:
          f.updatePart("ch", 20001, [1]);
          break;
        default:
          f.updatePart("ch", 2e4, [1]);
          break;
      }
      switch (
        (f.removePart(AvatarFigurePartType.COAT_CHEST),
        this._gameEngine.roomEngine?.addObjectUser(
          GameArenaView.GAME_ROOM_ID,
          a,
          new Vector3d(t, r, 0),
          d,
          o,
          1,
          f.getFigureString(),
        ),
        this._gameEngine.roomEngine?.updateObjectUserPosture(GameArenaView.GAME_ROOM_ID, a, "std"),
        this._gameEngine.roomEngine?.updateObjectUserAction(
          GameArenaView.GAME_ROOM_ID,
          a,
          RoomObjectVariableEnum.AVATAR_IS_PLAYING_GAME,
          1,
        ),
        this._addedHumanIds.push(a),
        e.visualizationMode)
      ) {
        case SnowWarViewMode.GHOST:
          this.visualizeAsGhost(this.getRoomUserObject(a));
          break;
        case SnowWarViewMode.INVISIBLE:
          this.hideVisualization(this.getRoomUserObject(a));
          break;
      }
    } else {
      this._gameEngine.roomEngine?.updateObjectUser(
        GameArenaView.GAME_ROOM_ID,
        a,
        new Vector3d(t, r, 0),
        new Vector3d(t, r, 0),
        false,
        0,
        d,
        o,
      );
      this._gameEngine.roomEngine?.updateObjectUserPosture(
        GameArenaView.GAME_ROOM_ID,
        a,
        e.posture,
        e.isDefeatedBot ? AvatarAction.SNOWWAR_DIE_HOLD_PARAMETER : "",
      );
      let f =
        e.posture !== AvatarAction.POSTURE_SNOWWAR_DIE_BACK && e.posture !== AvatarAction.POSTURE_SNOWWAR_DIE_FRONT;
      this._gameEngine.roomEngine?.updateObjectUserAction(
        GameArenaView.GAME_ROOM_ID,
        a,
        RoomObjectVariableEnum.AVATAR_IS_PLAYING_GAME,
        Number(f),
      );
    }
    let c = this.getRoomUserObject(a);
    if (c != null) {
      let f = c.getVisualization();
      if (f?.getSprite(0) != null) {
        f.getSprite(0).alpha = e.invincible ? 100 : 255;
      }
      let l = this._gameEngine.getCurrentPlayer();
      if (l != null && e !== l && (e.team !== l.team || (this._gameEngine.gameMode === 1 && !e.isGhost))) {
        if (this._gameEngine.roomEngine?.playerUnderCursor === a && !e.invincible && !e.isStunned()) {
          this._gameEngine.roomEngine?.updateObjectUserEffect(
            GameArenaView.GAME_ROOM_ID,
            a,
            GameArenaView.EFFECT_CROSSHAIR,
          );
        } else {
          this._gameEngine.roomEngine?.updateObjectUserEffect(GameArenaView.GAME_ROOM_ID, a, 0);
        }
      }
    }
  }
  updateSnowballGameObject(e) {
    let t = e.location3D.x / Tile.TILE_WIDTH;
    let r = e.location3D.y / Tile.TILE_WIDTH;
    let a = e.location3D.z / Tile.TILE_HALFWIDTH;
    let s = new Vector3d(t, r, a);
    let o = e.gameObjectId;
    if (this._addedSnowballIds.indexOf(o) === -1) {
      this._gameEngine.roomEngine?.addObjectSnowWar(GameArenaView.GAME_ROOM_ID, o, s, RoomObjectCategoryEnum.SNOWBALL);
      this._addedSnowballIds.push(o);
      return;
    }
    this._gameEngine.roomEngine?.updateObjectSnowWar(GameArenaView.GAME_ROOM_ID, o, s, RoomObjectCategoryEnum.SNOWBALL);
  }
  updateSnowballMachineGameObject(e) {
    let t = this._gameEngine.roomEngine;
    let r = t?.getRoomObject(
      GameArenaView.GAME_ROOM_ID,
      e.fuseObjectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (r != null && r.getState(0) !== e.snowballCount) {
      t?.updateObjectFurniture(GameArenaView.GAME_ROOM_ID, e.fuseObjectId, null, null, e.snowballCount, null);
      r.setState(e.snowballCount, 0);
    }
  }
  updateSnowballPileGameObject(e) {
    let t = this._gameEngine.roomEngine;
    let r = t?.getRoomObject(
      GameArenaView.GAME_ROOM_ID,
      e.fuseObjectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    let a = e.maxSnowballs - e.snowballCount;
    if (r != null && r.getState(0) !== a) {
      t?.updateObjectFurniture(GameArenaView.GAME_ROOM_ID, e.fuseObjectId, null, null, a, null);
      r.setState(a, 0);
    }
  }
  updateTreeGameObject(e) {
    let t = this._gameEngine.roomEngine;
    let r = t?.getRoomObject(
      GameArenaView.GAME_ROOM_ID,
      e.fuseObjectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (r != null && r.getState(0) !== e.hits) {
      t?.updateObjectFurniture(GameArenaView.GAME_ROOM_ID, e.fuseObjectId, null, null, e.hits, null);
      r.setState(e.hits, 0);
    }
  }
  getRoomUserObject(e) {
    return (
      this._gameEngine.roomEngine?.getRoomObject(
        GameArenaView.GAME_ROOM_ID,
        e,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
      ) ?? null
    );
  }
  visualizeAsGhost(e) {
    let t = e?.getVisualization();
    if (t != null)
      for (let r = 0; r < t.spriteCount; r++) {
        let a = t.getSprite(r);
        if (a != null) {
          a.blendMode = BlendMode.HARDLIGHT;
        }
      }
  }
  hideVisualization(e) {
    let t = e?.getVisualization();
    if (t != null)
      for (let r = 0; r < t.spriteCount; r++) {
        let a = t.getSprite(r);
        if (a != null) {
          a.visible = false;
        }
      }
  }
};
