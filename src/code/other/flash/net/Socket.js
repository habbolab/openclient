var defaultWebSocketSubprotocol = "habbo-classic";
var Socket = class Socket extends EventDispatcher {
  static {
    __name(this, "Socket");
  }
  static #socketDataListeners = new Set();
  static addSocketDataListener(e) {
    Socket.#socketDataListeners.add(e);
    return () => {
      Socket.#socketDataListeners.delete(e);
    };
  }
  static DEFAULT_WEBSOCKET_PATH = "/websocket";
  static PROXY_CONNECTED_MARKER = "__habbo_air_tcp_proxy_connected__";
  #connection = null;
  #incoming = new ByteArray();
  #outgoing = new ByteArray();
  _endian = "bigEndian";
  _objectEncoding = 0;
  _awaitingProxyConnect = false;
  _connectDispatched = false;
  get connected() {
    return this.#connection?.readyState === WebSocket.OPEN;
  }
  get endian() {
    return this._endian;
  }
  set endian(endian) {
    this._endian = endian;
    this.#incoming.endian = endian;
    this.#outgoing.endian = endian;
  }
  get objectEncoding() {
    return this._objectEncoding;
  }
  set objectEncoding(objectEncoding) {
    this._objectEncoding = objectEncoding;
    this.#incoming.objectEncoding = objectEncoding;
    this.#outgoing.objectEncoding = objectEncoding;
  }
  get bytesAvailable() {
    return this.#incoming.bytesAvailable;
  }
  connect(e, t) {
    let r = this.resolveUrl(e, t);
    this._awaitingProxyConnect = r.includes("/habbo-air-tcp-proxy/");
    this._connectDispatched = false;
    // patch 065-protocol-file
    let subprotocol = globalThis.__ocProtocol?.subprotocol ?? defaultWebSocketSubprotocol;
    // end patch 065-protocol-file
    let webSocket = new WebSocket(r, subprotocol);
    let connection = this.#connection;
    this.#connection = webSocket;
    connection?.close();
    webSocket.binaryType = "arraybuffer";
    let o = __name((d = "Socket error") => {
      if (this.#connection === webSocket) {
        this.#connection = null;
        this.dispatchEvent(
          this._connectDispatched
            ? new FlashEvent(FlashEvent.CLOSE)
            : new IOErrorEvent(IOErrorEvent.IO_ERROR, false, false, d),
        );
      }
    }, "finish");
    webSocket.addEventListener("open", () => {
      if (this.#connection === webSocket) {
        if (webSocket.protocol !== subprotocol) {
          let s = "WebSocket subprotocol was not negotiated.";
          webSocket.close(1002, s);
          o(s);
          return;
        }
        if (!this._awaitingProxyConnect) {
          this.#dispatchConnectOnce();
        }
      }
    });
    webSocket.addEventListener("close", () => o());
    webSocket.addEventListener("error", () => {
      if (!this._connectDispatched) {
        o();
      }
    });
    webSocket.addEventListener("message", (s) => {
      if (this.#connection !== webSocket) return;
      let data = s.data;
      let d;
      if (data instanceof ArrayBuffer) d = new Uint8Array(data);
      else if (ArrayBuffer.isView(data))
        d = new Uint8Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
      else if (typeof data == "string") {
        if (this._awaitingProxyConnect && data === Socket.PROXY_CONNECTED_MARKER) {
          this.#dispatchConnectOnce();
          return;
        }
        d = getTextEncoder().encode(data);
      } else d = new Uint8Array();
      this.#appendIncomingBytes(ByteArray.fromBytesCopy(d));
      this.dispatchEvent(
        new FlashProgressEvent(FlashProgressEvent.SOCKET_DATA, false, false, d.byteLength, d.byteLength),
      );
      for (let c of [...Socket.#socketDataListeners]) c();
    });
  }
  close() {
    this.#connection?.close();
  }
  readBoolean() {
    return this.#incoming.readBoolean();
  }
  readByte() {
    return this.#incoming.readByte();
  }
  writeBytes(e, t = 0, r = 0) {
    this.#outgoing.writeBytes(e, t, r);
  }
  readDouble() {
    return this.#incoming.readDouble();
  }
  readFloat() {
    return this.#incoming.readFloat();
  }
  readInt() {
    return this.#incoming.readInt();
  }
  readMultiByte(e, t) {
    return this.#incoming.readMultiByte(e, t);
  }
  readObject() {
    return this.#incoming.readObject();
  }
  readShort() {
    return this.#incoming.readShort();
  }
  readUnsignedByte() {
    return this.#incoming.readUnsignedByte();
  }
  readUnsignedInt() {
    return this.#incoming.readUnsignedInt();
  }
  readUnsignedShort() {
    return this.#incoming.readUnsignedShort();
  }
  readUTF() {
    return this.#incoming.readUTF();
  }
  readUTFBytes(e) {
    return this.#incoming.readUTFBytes(e);
  }
  flush() {
    if (!(!this.connected || this.#connection == null)) {
      this.#connection.send(this.#outgoing.toUint8Array());
      this.#outgoing.clear();
    }
  }
  readBytes(e, t = 0, r = 0) {
    let bytesAvailable = this.#incoming.bytesAvailable;
    let s = resolveReadLength(r, bytesAvailable);
    this.#incoming.readBytes(e, t, s);
    let o = this.#incoming.readBytes();
    this.#incoming.clear();
    if (o && o.length > 0) {
      this.#incoming.writeBytes(o);
      this.#incoming.position = 0;
    }
  }
  writeBoolean(e) {
    this.#outgoing.writeBoolean(e);
  }
  writeByte(e) {
    this.#outgoing.writeByte(e);
  }
  writeDouble(e) {
    this.#outgoing.writeDouble(e);
  }
  writeFloat(e) {
    this.#outgoing.writeFloat(e);
  }
  writeInt(e) {
    this.#outgoing.writeInt(e);
  }
  writeMultiByte(e, t) {
    this.#outgoing.writeMultiByte(e, t);
  }
  writeObject(e) {
    this.#outgoing.writeObject(e);
  }
  writeShort(e) {
    this.#outgoing.writeShort(e);
  }
  writeUnsignedInt(e) {
    this.#outgoing.writeUnsignedInt(e);
  }
  writeUnsignedShort(e) {
    this.#outgoing.writeUnsignedShort(e);
  }
  writeUTF(e) {
    this.#outgoing.writeUTF(e);
  }
  writeUTFBytes(e) {
    this.#outgoing.writeUTFBytes(e);
  }
  resolveUrl(e, t) {
    let r = e.replace(/\?TCP_NODELAY$/, "");
    let a = r.startsWith("ws://") || r.startsWith("wss://");
    let s = a ? "" : "wss";
    try {
      let url = new URL(a ? r : `${s}://${r}`);
      if (t > 0 && url.port === "") {
        url.port = String(t);
      }
      if (url.pathname === "" || url.pathname === "/") {
        url.pathname = Socket.DEFAULT_WEBSOCKET_PATH;
      }
      return url.toString();
    } catch {
      let o = t > 0 && !/:\d+(\/|$)/.test(r) ? `:${t}` : "";
      let d = r.endsWith("/") ? Socket.DEFAULT_WEBSOCKET_PATH.slice(1) : Socket.DEFAULT_WEBSOCKET_PATH;
      return `${a ? r : `${s}://${r}`}${o}${d}`;
    }
  }
  #appendIncomingBytes(e) {
    let position = this.#incoming.position;
    this.#incoming.position = this.#incoming.length;
    this.#incoming.writeBytes(e);
    this.#incoming.position = position;
  }
  #dispatchConnectOnce() {
    if (!this._connectDispatched) {
      this._connectDispatched = true;
      this._awaitingProxyConnect = false;
      this.dispatchEvent(new FlashEvent(FlashEvent.CONNECT));
    }
  }
};
