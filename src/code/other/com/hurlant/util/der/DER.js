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
        let sequence = new Sequence(r, s);
        let c = Array.isArray(t) ? [...t] : null;
        for (; e.position < o;) {
          let f = c?.shift();
          for (; f?.optional && Array.isArray(f.value) !== DER.isConstructedType(e);) {
            sequence.push(f.defaultValue ?? null);
            sequence[String(f.name)] = f.defaultValue ?? null;
            f = c?.shift();
          }
          if (f != null) {
            let l = String(f.name ?? "");
            if (f.extract) {
              let _ = DER.peekElementLength(e);
              let byteArray = new ByteArray();
              e.readBytes(byteArray, 0, _);
              sequence[`${l}_bin`] = byteArray;
              byteArray.position = 0;
              e.position -= _;
            }
            let b = DER.parse(e, f.value ?? null);
            sequence.push(b);
            sequence[l] = b;
          } else sequence.push(DER.parse(e));
        }
        return sequence;
      }
      case 17: {
        let o = e.position + s;
        let derSet = new DerSet(r, s);
        for (; e.position < o;) derSet.push(DER.parse(e));
        return derSet;
      }
      case 2: {
        let byteArray = new ByteArray();
        e.readBytes(byteArray, 0, s);
        byteArray.position = 0;
        return new Integer(r, s, byteArray);
      }
      case 6: {
        let byteArray = new ByteArray();
        e.readBytes(byteArray, 0, s);
        byteArray.position = 0;
        return new ObjectIdentifier(r, s, byteArray);
      }
      case 3:
        if ((e.toUint8Array()[e.position] ?? 0) === 0) {
          e.position++;
          s--;
        }
      case 4: {
        let byteString = new ByteString(r, s);
        e.readBytes(byteString, 0, s);
        return byteString;
      }
      case 5:
        return null;
      case 19: {
        let printableString = new PrintableString(r, s);
        printableString.setString(e.readUTFBytes(s));
        return printableString;
      }
      case 20:
      case 34: {
        let printableString = new PrintableString(r, s);
        printableString.setString(e.readUTFBytes(s));
        return printableString;
      }
      case 23: {
        let utcTime = new UTCTime(r, s);
        utcTime.setUTCTime(e.readUTFBytes(s));
        return utcTime;
      }
      default: {
        let byteString = new ByteString(r, s);
        if (a) {
          let byteArray = new ByteArray();
          for (e.readBytes(byteArray, 0, s), byteArray.position = 0; byteArray.bytesAvailable > 0;)
            byteString.writeBytes(DER.parse(byteArray) ?? new ByteArray());
          byteString.position = 0;
          return byteString;
        }
        e.readBytes(byteString, 0, s);
        return byteString;
      }
    }
  }
  static wrapDER(e, t) {
    let byteArray = new ByteArray();
    let length = t.length;
    byteArray.writeByte(e);
    if (length < 128) {
      byteArray.writeByte(length);
    } else {
      if (length < 256) {
        byteArray.writeByte(129);
        byteArray.writeByte(length);
      } else {
        if (length < 65536) {
          byteArray.writeByte(130);
          byteArray.writeByte(length >> 8);
          byteArray.writeByte(length);
        } else {
          if (length < 65536 * 256) {
            byteArray.writeByte(131);
            byteArray.writeByte(length >> 16);
            byteArray.writeByte(length >> 8);
            byteArray.writeByte(length);
          } else {
            byteArray.writeByte(132);
            byteArray.writeByte(length >> 24);
            byteArray.writeByte(length >> 16);
            byteArray.writeByte(length >> 8);
            byteArray.writeByte(length);
          }
        }
      }
    }
    byteArray.writeBytes(t);
    byteArray.position = 0;
    return byteArray;
  }
  static peekElementLength(e) {
    let position = e.position;
    e.position++;
    let r = e.readUnsignedByte();
    if (r >= 128) {
      let a = r & 127;
      for (r = 0; a-- > 0;) r = (r << 8) | e.readUnsignedByte();
    }
    r += e.position - position;
    e.position = position;
    return r;
  }
  static isConstructedType(e) {
    return ((e.toUint8Array()[e.position] ?? 0) & 32) !== 0;
  }
};
