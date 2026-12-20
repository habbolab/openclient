var RoomWidgetPlayListPlayStateMessage = class extends RoomWidgetMessage {
  constructor(type, furniId, position = -1) {
    super(type);
    this.furniId = furniId;
    this.position = position;
  }
  static {
    __name(this, "RoomWidgetPlayListPlayStateMessage");
  }
  static TOGGLE_PLAY_PAUSE = "RWPLPS_TOGGLE_PLAY_PAUSE";
};
