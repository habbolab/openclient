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
  set endian(e) {
    this._endian = e;
    this.#incoming.endian = e;
    this.#outgoing.endian = e;
  }
  get objectEncoding() {
    return this._objectEncoding;
  }
  set objectEncoding(e) {
    this._objectEncoding = e;
    this.#incoming.objectEncoding = e;
    this.#outgoing.objectEncoding = e;
  }
  get bytesAvailable() {
    return this.#incoming.bytesAvailable;
  }
  connect(e, r) {
    let t = this.resolveUrl(e, r);
    this._awaitingProxyConnect = t.includes("/habbo-air-tcp-proxy/");
    this._connectDispatched = false;
    // patch 065-protocol-file
    let i = globalThis.__ocProtocol?.subprotocol ?? defaultWebSocketSubprotocol;
    // end patch 065-protocol-file
    let s = new WebSocket(t, i);
    this.#connection = s;
    s.binaryType = "arraybuffer";
    s.addEventListener("open", () => {
      if (s.protocol !== i) {
        let o = "WebSocket subprotocol was not negotiated.";
        s.close(1002, o);
        this.dispatchEvent(new IOErrorEvent(IOErrorEvent.IO_ERROR, false, false, o));
        return;
      }
      if (!this._awaitingProxyConnect) {
        this.#dispatchConnectOnce();
      }
    });
    this.#connection.addEventListener("close", () => {
      if (this._awaitingProxyConnect && !this._connectDispatched) {
        this.dispatchEvent(new IOErrorEvent(IOErrorEvent.IO_ERROR, false, false, "Socket error"));
      }
      this.dispatchEvent(new FlashEvent(FlashEvent.CLOSE));
    });
    this.#connection.addEventListener("error", () => {
      this.dispatchEvent(new IOErrorEvent(IOErrorEvent.IO_ERROR, false, false, "Socket error"));
    });
    this.#connection.addEventListener("message", (o) => {
      let d = o.data;
      let c;
      if (d instanceof ArrayBuffer) c = new Uint8Array(d);
      else if (ArrayBuffer.isView(d)) c = new Uint8Array(d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength));
      else if (typeof d == "string") {
        if (this._awaitingProxyConnect && d === Socket.PROXY_CONNECTED_MARKER) {
          this.#dispatchConnectOnce();
          return;
        }
        c = getTextEncoder().encode(d);
      } else c = new Uint8Array();
      this.#appendIncomingBytes(ByteArray.fromBytesCopy(c));
      this.dispatchEvent(
        new FlashProgressEvent(FlashProgressEvent.SOCKET_DATA, false, false, c.byteLength, c.byteLength),
      );
      for (let f of [...Socket.#socketDataListeners]) f();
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
  writeBytes(e, r = 0, t = 0) {
    this.#outgoing.writeBytes(e, r, t);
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
  readMultiByte(e, r) {
    return this.#incoming.readMultiByte(e, r);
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
  readBytes(e, r = 0, t = 0) {
    let i = this.#incoming.bytesAvailable;
    let s = resolveReadLength(t, i);
    this.#incoming.readBytes(e, r, s);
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
  writeMultiByte(e, r) {
    this.#outgoing.writeMultiByte(e, r);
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
  resolveUrl(e, r) {
    let t = e.replace(/\?TCP_NODELAY$/, "");
    let i = t.startsWith("ws://") || t.startsWith("wss://");
    let s = i ? "" : "wss";
    try {
      let o = new URL(i ? t : `${s}://${t}`);
      if (r > 0 && o.port === "") {
        o.port = String(r);
      }
      if (o.pathname === "" || o.pathname === "/") {
        o.pathname = Socket.DEFAULT_WEBSOCKET_PATH;
      }
      return o.toString();
    } catch {
      let o = r > 0 && !/:\d+(\/|$)/.test(t) ? `:${r}` : "";
      let d = t.endsWith("/") ? Socket.DEFAULT_WEBSOCKET_PATH.slice(1) : Socket.DEFAULT_WEBSOCKET_PATH;
      return `${i ? t : `${s}://${t}`}${o}${d}`;
    }
  }
  #appendIncomingBytes(e) {
    let r = this.#incoming.position;
    this.#incoming.position = this.#incoming.length;
    this.#incoming.writeBytes(e);
    this.#incoming.position = r;
  }
  #dispatchConnectOnce() {
    if (!this._connectDispatched) {
      this._connectDispatched = true;
      this._awaitingProxyConnect = false;
      this.dispatchEvent(new FlashEvent(FlashEvent.CONNECT));
    }
  }
};
