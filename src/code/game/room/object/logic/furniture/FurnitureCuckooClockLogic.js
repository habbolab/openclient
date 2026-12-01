var FurnitureCuckooClockLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureCuckooClockLogic");
  }
  _state = -1;
  _lastMessageLoc = null;
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectPlaySoundIdEvent.PLAY_SOUND_AT_PITCH]);
  }
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    let t = e instanceof RoomObjectDataUpdateMessage ? e : null;
    if (t != null) {
      if (this._state !== -1 && t.state !== this._state) {
        this.playSoundAt(this._lastMessageLoc?.z ?? 0);
      }
      this._state = t.state;
    } else {
      if (e?.loc != null) {
        this._lastMessageLoc = e.loc;
      }
    }
  }
  playSoundAt(e) {
    if (this.object == null) return;
    let t = Math.pow(2, e - 1.2);
    this.eventDispatcher?.dispatchEvent?.(
      new RoomObjectPlaySoundIdEvent(
        RoomObjectPlaySoundIdEvent.PLAY_SOUND_AT_PITCH,
        this.object,
        "FURNITURE_cuckoo_clock",
        t,
      ),
    );
  }
};
