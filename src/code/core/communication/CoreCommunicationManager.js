var CoreCommunicationManager = class extends Component {
  static {
    __name(this, "CoreCommunicationManager");
  }
  _connections = [];
  constructor(e, t = 0) {
    super(e, t);
    this.registerUpdateReceiver(this, 0);
  }
  dispose() {
    this.removeUpdateReceiver(this);
    for (let e of this._connections) e.dispose?.();
    this._connections = [];
    super.dispose();
  }
  createConnection(unknownICoreCommunicationConnection1 = null) {
    let socketConnection = new SocketConnection(this, unknownICoreCommunicationConnection1);
    this._connections.push(socketConnection);
    return socketConnection;
  }
  update(e) {
    for (let t = 0; t < this._connections.length;) {
      let r = this._connections[t];
      r.processReceivedData();
      if (this.disposed) return;
      if (r.disposed) {
        this._connections.splice(t, 1);
      } else {
        t += 1;
      }
    }
  }
};
