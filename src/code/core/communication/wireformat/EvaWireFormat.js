var EvaWireFormat = class EvaWireFormat {
  static {
    __name(this, "EvaWireFormat");
  }
  static MAX_MESSAGE_LENGTH = 256 * 1024;
  dispose() {}
  encode(e, r) {
    let byteArray = new ByteArray();
    byteArray.writeInt(0);
    byteArray.writeShort(e);
    for (let s of r ?? [])
      // patch 065-protocol-file
      if (typeof s == "string") byteArray.writeUTF(globalThis.__ocWords?.sent.get(e)?.get(s) ?? globalThis.__ocWords?.out.get(s) ?? s);
      // end patch 065-protocol-file
      else if (typeof s == "number" && Number.isInteger(s)) byteArray.writeInt(s);
      else if (typeof s == "boolean") byteArray.writeBoolean(s);
      else if (s instanceof Short) byteArray.writeShort(s.value);
      else if (s instanceof Byte) byteArray.writeByte(s.value);
      else if (s instanceof Long) {
        let o = s.value;
        let d = o < 0;
        if (d) {
          o = -o;
        }
        let c = Math.floor(o / 4294967296);
        let f = o & 4294967295;
        if (d) {
          c = ~c;
          f = ~(f - 1);
          if (f === 0) {
            c += 1;
          }
        }
        byteArray.writeUnsignedInt(c >>> 0);
        byteArray.writeUnsignedInt(f >>> 0);
      } else if (s instanceof ByteArray) {
        byteArray.writeInt(s.length);
        byteArray.writeBytes(s);
      }
    let length = byteArray.length;
    byteArray.position = 0;
    byteArray.writeInt(length - 4);
    byteArray.position = length;
    return byteArray;
  }
  splitMessages(e, connection) {
    let t = [];
    for (;;) {
      if (e.bytesAvailable < 6) return t;
      let position = e.position;
      let s = 0;
      if (connection != null) {
        connection.mark();
        let byteArray = new ByteArray();
        e.readBytes(byteArray, 0, 4);
        connection.decipher(byteArray);
        byteArray.position = 0;
        s = byteArray.readInt();
      } else s = e.readInt();
      if (s < 2 || s > EvaWireFormat.MAX_MESSAGE_LENGTH) throw new Error(`Invalid message length ${s}`);
      if (e.bytesAvailable < s) {
        e.position = position;
        connection?.reset();
        return t;
      }
      let byteArray = new ByteArray();
      if (connection != null) {
        let byteArray2 = new ByteArray();
        e.readBytes(byteArray2, 0, s);
        connection.decipher(byteArray2);
        byteArray.writeBytes(byteArray2, 0, s);
      } else e.readBytes(byteArray, 0, s);
      byteArray.position = 0;
      let c = byteArray.readShort();
      t.push(new EvaMessageDataWrapper(c, byteArray));
    }
  }
};
