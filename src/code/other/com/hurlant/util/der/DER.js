var DER = class DER {
  static {
    __name(this, "DER");
  }
  static indent = "";
  static parse(e, t = null) {
    let r = e.readUnsignedByte();
    let a = (r & 32) !== 0;
    r &= 31;
    let s = e.readUnsignedByte();
    if (s >= 128) {
      let o = s & 127;
      for (s = 0; o-- > 0;) s = (s << 8) | e.readUnsignedByte();
    }
    switch (r) {
      case 0:
      case 16: {
        let o = e.position + s;
        let d = new Sequence(r, s);
        let c = Array.isArray(t) ? [...t] : null;
        for (; e.position < o;) {
          let f = c?.shift();
          for (; f?.optional && Array.isArray(f.value) !== DER.isConstructedType(e);) {
            d.push(f.defaultValue ?? null);
            d[String(f.name)] = f.defaultValue ?? null;
            f = c?.shift();
          }
          if (f != null) {
            let l = String(f.name ?? "");
            if (f.extract) {
              let _ = DER.peekElementLength(e);
              let u = new ByteArray();
              e.readBytes(u, 0, _);
              d[`${l}_bin`] = u;
              u.position = 0;
              e.position -= _;
            }
            let b = DER.parse(e, f.value ?? null);
            d.push(b);
            d[l] = b;
          } else d.push(DER.parse(e));
        }
        return d;
      }
      case 17: {
        let o = e.position + s;
        let d = new DerSet(r, s);
        for (; e.position < o;) d.push(DER.parse(e));
        return d;
      }
      case 2: {
        let o = new ByteArray();
        e.readBytes(o, 0, s);
        o.position = 0;
        return new Integer(r, s, o);
      }
      case 6: {
        let o = new ByteArray();
        e.readBytes(o, 0, s);
        o.position = 0;
        return new ObjectIdentifier(r, s, o);
      }
      case 3:
        if ((e.toUint8Array()[e.position] ?? 0) === 0) {
          e.position++;
          s--;
        }
      case 4: {
        let o = new ByteString(r, s);
        e.readBytes(o, 0, s);
        return o;
      }
      case 5:
        return null;
      case 19: {
        let o = new PrintableString(r, s);
        o.setString(e.readUTFBytes(s));
        return o;
      }
      case 20:
      case 34: {
        let o = new PrintableString(r, s);
        o.setString(e.readUTFBytes(s));
        return o;
      }
      case 23: {
        let o = new UTCTime(r, s);
        o.setUTCTime(e.readUTFBytes(s));
        return o;
      }
      default: {
        let o = new ByteString(r, s);
        if (a) {
          let d = new ByteArray();
          for (e.readBytes(d, 0, s), d.position = 0; d.bytesAvailable > 0;)
            o.writeBytes(DER.parse(d) ?? new ByteArray());
          o.position = 0;
          return o;
        }
        e.readBytes(o, 0, s);
        return o;
      }
    }
  }
  static wrapDER(e, t) {
    let r = new ByteArray();
    let a = t.length;
    r.writeByte(e);
    if (a < 128) {
      r.writeByte(a);
    } else {
      if (a < 256) {
        r.writeByte(129);
        r.writeByte(a);
      } else {
        if (a < 65536) {
          r.writeByte(130);
          r.writeByte(a >> 8);
          r.writeByte(a);
        } else {
          if (a < 65536 * 256) {
            r.writeByte(131);
            r.writeByte(a >> 16);
            r.writeByte(a >> 8);
            r.writeByte(a);
          } else {
            r.writeByte(132);
            r.writeByte(a >> 24);
            r.writeByte(a >> 16);
            r.writeByte(a >> 8);
            r.writeByte(a);
          }
        }
      }
    }
    r.writeBytes(t);
    r.position = 0;
    return r;
  }
  static peekElementLength(e) {
    let t = e.position;
    e.position++;
    let r = e.readUnsignedByte();
    if (r >= 128) {
      let a = r & 127;
      for (r = 0; a-- > 0;) r = (r << 8) | e.readUnsignedByte();
    }
    r += e.position - t;
    e.position = t;
    return r;
  }
  static isConstructedType(e) {
    return ((e.toUint8Array()[e.position] ?? 0) & 32) !== 0;
  }
};
