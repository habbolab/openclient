var CoreCommunicationManager = class extends Component {
  static {
    __name(this, "CoreCommunicationManager");
  }
  _connections = [];
  constructor(context, flags = 0) {
    super(context, flags);
    this.registerUpdateReceiver(this, 0);
  }
  dispose() {
    this.removeUpdateReceiver(this);
    for (let connection of this._connections) connection.dispose?.();
    this._connections = [];
    super.dispose();
  }
  createConnection(unknownICoreCommunicationConnection1 = null) {
    let socketConnection = new SocketConnection(this, unknownICoreCommunicationConnection1);
    this._connections.push(socketConnection);
    return socketConnection;
  }
  update(time) {
    for (let index = 0; index < this._connections.length;) {
      let connection = this._connections[index];
      connection.processReceivedData();
      if (this.disposed) return;
      if (connection.disposed) {
        this._connections.splice(index, 1);
      } else {
        index += 1;
      }
    }
  }
};
