var HabboLoginTrackingStep = class {
  static {
    __name(this, "HabboLoginTrackingStep");
  }
  static AUTHENTICATED = "client.init.auth.ok";
  static CONNECTION_ESTABLISHED = "client.init.socket.ok";
  static CONNECTION_INIT = "client.init.socket.init";
  static HANDSHAKE_FAIL = "client.init.handshake.fail";
  static HANDSHAKED = "client.init.handshake.ok";
  static HANDSHAKING = "client.init.handshake.start";
  static HOTELVIEW_LOAD_FAILED = "client.init.hotelview.fail";
  static HOTELVIEW_LOAD_OK = "client.init.hotelview.ok";
  static HOTELVIEW_LOAD_START = "client.init.hotelview.start";
  static ROOM_ENTER = "client.init.room.enter";
};
