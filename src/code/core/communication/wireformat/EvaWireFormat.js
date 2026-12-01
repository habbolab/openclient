var EvaWireFormat = class EvaWireFormat {
  static {
    __name(this, "EvaWireFormat");
  }
  static MAX_MESSAGE_LENGTH = 256 * 1024;
  dispose() {}
  encode(e, r) {
    let t = new ByteArray();
    t.writeInt(0);
    t.writeShort(e);
    for (let s of r ?? [])
      // patch 065-protocol-file
      if (typeof s == "string") t.writeUTF(globalThis.__ocWords?.sent.get(e)?.get(s) ?? globalThis.__ocWords?.out.get(s) ?? s);
      // end patch 065-protocol-file
      else if (typeof s == "number" && Number.isInteger(s)) t.writeInt(s);
      else if (typeof s == "boolean") t.writeBoolean(s);
      else if (s instanceof Short) t.writeShort(s.value);
      else if (s instanceof Byte) t.writeByte(s.value);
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
        t.writeUnsignedInt(c >>> 0);
        t.writeUnsignedInt(f >>> 0);
      } else if (s instanceof ByteArray) {
        t.writeInt(s.length);
        t.writeBytes(s);
      }
    let i = t.length;
    t.position = 0;
    t.writeInt(i - 4);
    t.position = i;
    return t;
  }
  splitMessages(e, o) {
    let t = [];
    for (;;) {
      if (e.bytesAvailable < 6) return t;
      let i = e.position;
      let s = 0;
      if (o != null) {
        o.mark();
        let f = new ByteArray();
        e.readBytes(f, 0, 4);
        o.decipher(f);
        f.position = 0;
        s = f.readInt();
      } else s = e.readInt();
      if (s < 2 || s > EvaWireFormat.MAX_MESSAGE_LENGTH) throw new Error(`Invalid message length ${s}`);
      if (e.bytesAvailable < s) {
        e.position = i;
        o?.reset();
        return t;
      }
      let d = new ByteArray();
      if (o != null) {
        let f = new ByteArray();
        e.readBytes(f, 0, s);
        o.decipher(f);
        d.writeBytes(f, 0, s);
      } else e.readBytes(d, 0, s);
      d.position = 0;
      let c = d.readShort();
      t.push(new EvaMessageDataWrapper(c, d));
    }
  }
};
