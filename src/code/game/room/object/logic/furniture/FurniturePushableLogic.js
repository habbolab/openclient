var FurniturePushableLogic = class FurniturePushableLogic extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurniturePushableLogic");
  }
  static ANIMATION_NOT_MOVING = 0;
  static MAX_ANIMATION_COUNT = 10;
  _oldLocation = new Vector3d();
  constructor() {
    super();
    this.setMoveUpdateInterval(MovingObjectLogic.DEFAULT_UPDATE_INTERVAL);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    if (roomObjectUpdateMessage == null) return;
    let moveUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectMoveUpdateMessage ? roomObjectUpdateMessage : null;
    if (this.object != null && moveUpdateMessage == null && roomObjectUpdateMessage.loc != null) {
      let location = this.object.getLocation();
      let locationDelta = Vector3d.dif(roomObjectUpdateMessage.loc, location);
      if (locationDelta != null && Math.abs(locationDelta.x) < 2 && Math.abs(locationDelta.y) < 2) {
        let targetLocation = location;
        if (Math.abs(locationDelta.x) > 1 || Math.abs(locationDelta.y) > 1) {
          targetLocation = Vector3d.sum(location, Vector3d.product(locationDelta, 0.5));
        }
        if (targetLocation != null) {
          let dir = roomObjectUpdateMessage.dir ?? this.object.getDirection();
          if (dir == null) return;
          moveUpdateMessage = new RoomObjectMoveUpdateMessage(targetLocation, roomObjectUpdateMessage.loc, dir);
          super.processUpdateMessage(moveUpdateMessage);
          return;
        }
      }
    }
    if (roomObjectUpdateMessage.loc != null && moveUpdateMessage == null) {
      let dir = roomObjectUpdateMessage.dir ?? this.object?.getDirection();
      if (dir == null) return;
      moveUpdateMessage = new RoomObjectMoveUpdateMessage(
        roomObjectUpdateMessage.loc,
        roomObjectUpdateMessage.loc,
        dir,
      );
      super.processUpdateMessage(moveUpdateMessage);
    }
    let animationTime =
      moveUpdateMessage == null || Number.isNaN(moveUpdateMessage.animationTime)
        ? MovingObjectLogic.DEFAULT_UPDATE_INTERVAL
        : moveUpdateMessage.animationTime;
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (dataUpdateMessage != null) {
      if (dataUpdateMessage.state > 0) {
        this.setMoveUpdateInterval(animationTime / this.getUpdateIntervalValue(dataUpdateMessage.state));
      } else {
        this.setMoveUpdateInterval(1);
      }
      this.handleDataUpdateMessage(dataUpdateMessage);
      return;
    }
    super.processUpdateMessage(roomObjectUpdateMessage);
  }
  update(time) {
    if (this.object != null) {
      this._oldLocation.assign(this.object.getLocation());
      super.update(time);
      if (
        (Vector3d.dif(this.object.getLocation(), this._oldLocation)?.length ?? 0) === 0 &&
        this.object.getState(0) !== FurniturePushableLogic.ANIMATION_NOT_MOVING
      ) {
        this.object.setState(FurniturePushableLogic.ANIMATION_NOT_MOVING, 0);
      }
    }
  }
  getUpdateIntervalValue(state) {
    return Math.trunc(state / FurniturePushableLogic.MAX_ANIMATION_COUNT);
  }
  getAnimationValue(state) {
    return state % FurniturePushableLogic.MAX_ANIMATION_COUNT;
  }
  handleDataUpdateMessage(roomObjectDataUpdateMessage) {
    let animationValue = this.getAnimationValue(roomObjectDataUpdateMessage.state);
    if (animationValue !== roomObjectDataUpdateMessage.state) {
      let legacyStuffData = new LegacyStuffData();
      legacyStuffData.setString(String(animationValue));
      roomObjectDataUpdateMessage = new RoomObjectDataUpdateMessage(
        animationValue,
        legacyStuffData,
        roomObjectDataUpdateMessage.extra,
      );
    }
    super.processUpdateMessage(roomObjectDataUpdateMessage);
  }
};
