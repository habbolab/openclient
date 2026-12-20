var defaultWebSocketSubprotocol = "habbo-classic";
var Socket = class Socket extends EventDispatcher {
  static {
    __name(this, "Socket");
  }
  static #socketDataListeners = new Set();
  static addSocketDataListener(listener) {
    Socket.#socketDataListeners.add(listener);
    return () => {
      Socket.#socketDataListeners.delete(listener);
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
  connect(host, port) {
    let url = this.resolveUrl(host, port);
    this._awaitingProxyConnect = url.includes("/habbo-air-tcp-proxy/");
    this._connectDispatched = false;
    // patch 065-protocol-file
    let subprotocol = globalThis.__ocProtocol?.subprotocol ?? defaultWebSocketSubprotocol;
    // end patch 065-protocol-file
    let webSocket = new WebSocket(url, subprotocol);
    let connection = this.#connection;
    this.#connection = webSocket;
    connection?.close();
    webSocket.binaryType = "arraybuffer";
    let finish = __name((message = "Socket error") => {
      if (this.#connection === webSocket) {
        this.#connection = null;
        this.dispatchEvent(
          this._connectDispatched
            ? new FlashEvent(FlashEvent.CLOSE)
            : new IOErrorEvent(IOErrorEvent.IO_ERROR, false, false, message),
        );
      }
    }, "finish");
    webSocket.addEventListener("open", () => {
      if (this.#connection === webSocket) {
        if (webSocket.protocol !== subprotocol) {
          let errorMessage = "WebSocket subprotocol was not negotiated.";
          webSocket.close(1002, errorMessage);
          finish(errorMessage);
          return;
        }
        if (!this._awaitingProxyConnect) {
          this.#dispatchConnectOnce();
        }
      }
    });
    webSocket.addEventListener("close", () => finish());
    webSocket.addEventListener("error", () => {
      if (!this._connectDispatched) {
        finish();
      }
    });
    webSocket.addEventListener("message", (event) => {
      if (this.#connection !== webSocket) return;
      let data = event.data;
      let bytes;
      if (data instanceof ArrayBuffer) bytes = new Uint8Array(data);
      else if (ArrayBuffer.isView(data))
        bytes = new Uint8Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
      else if (typeof data == "string") {
        if (this._awaitingProxyConnect && data === Socket.PROXY_CONNECTED_MARKER) {
          this.#dispatchConnectOnce();
          return;
        }
        bytes = getTextEncoder().encode(data);
      } else bytes = new Uint8Array();
      this.#appendIncomingBytes(ByteArray.fromBytesCopy(bytes));
      this.dispatchEvent(
        new FlashProgressEvent(FlashProgressEvent.SOCKET_DATA, false, false, bytes.byteLength, bytes.byteLength),
      );
      for (let listener of [...Socket.#socketDataListeners]) listener();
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
  writeBytes(bytes, offset = 0, length = 0) {
    this.#outgoing.writeBytes(bytes, offset, length);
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
  readMultiByte(length, charSet) {
    return this.#incoming.readMultiByte(length, charSet);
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
  readUTFBytes(length) {
    return this.#incoming.readUTFBytes(length);
  }
  flush() {
    if (!(!this.connected || this.#connection == null)) {
      this.#connection.send(this.#outgoing.toUint8Array());
      this.#outgoing.clear();
    }
  }
  readBytes(bytes, offset = 0, length = 0) {
    let bytesAvailable = this.#incoming.bytesAvailable;
    let readLength = resolveReadLength(length, bytesAvailable);
    this.#incoming.readBytes(bytes, offset, readLength);
    let remaining = this.#incoming.readBytes();
    this.#incoming.clear();
    if (remaining && remaining.length > 0) {
      this.#incoming.writeBytes(remaining);
      this.#incoming.position = 0;
    }
  }
  writeBoolean(value) {
    this.#outgoing.writeBoolean(value);
  }
  writeByte(value) {
    this.#outgoing.writeByte(value);
  }
  writeDouble(value) {
    this.#outgoing.writeDouble(value);
  }
  writeFloat(value) {
    this.#outgoing.writeFloat(value);
  }
  writeInt(value) {
    this.#outgoing.writeInt(value);
  }
  writeMultiByte(value, charSet) {
    this.#outgoing.writeMultiByte(value, charSet);
  }
  writeObject(value) {
    this.#outgoing.writeObject(value);
  }
  writeShort(value) {
    this.#outgoing.writeShort(value);
  }
  writeUnsignedInt(value) {
    this.#outgoing.writeUnsignedInt(value);
  }
  writeUnsignedShort(value) {
    this.#outgoing.writeUnsignedShort(value);
  }
  writeUTF(value) {
    this.#outgoing.writeUTF(value);
  }
  writeUTFBytes(value) {
    this.#outgoing.writeUTFBytes(value);
  }
  resolveUrl(host, port) {
    let address = host.replace(/\?TCP_NODELAY$/, "");
    let hasScheme = address.startsWith("ws://") || address.startsWith("wss://");
    let scheme = hasScheme ? "" : "wss";
    try {
      let url = new URL(hasScheme ? address : `${scheme}://${address}`);
      if (port > 0 && url.port === "") {
        url.port = String(port);
      }
      if (url.pathname === "" || url.pathname === "/") {
        url.pathname = Socket.DEFAULT_WEBSOCKET_PATH;
      }
      return url.toString();
    } catch {
      let portSuffix = port > 0 && !/:\d+(\/|$)/.test(address) ? `:${port}` : "";
      let pathSuffix = address.endsWith("/") ? Socket.DEFAULT_WEBSOCKET_PATH.slice(1) : Socket.DEFAULT_WEBSOCKET_PATH;
      return `${hasScheme ? address : `${scheme}://${address}`}${portSuffix}${pathSuffix}`;
    }
  }
  #appendIncomingBytes(bytes) {
    let position = this.#incoming.position;
    this.#incoming.position = this.#incoming.length;
    this.#incoming.writeBytes(bytes);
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
