(() => {
  const TYPES = { i: "int", s: "string", b: "bool", u: "short", y: "byte", l: "long", f: "float", d: "double", x: "bytes" };
  const READERS = { i: "readInt", s: "readString", b: "readBool", u: "readShort", y: "readByte", l: "readLong", f: "readFloat", d: "readDouble" };
  const SIZES = { i: 4, u: 2, y: 1, b: 1, l: 8, f: 4, d: 8 };
  const LENGTH = 2;
  const MAX_STRING = 0xffff;
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const hex = (bytes, separator = "") => Array.from(bytes ?? [], (b) => b.toString(16).padStart(2, "0")).join(separator);
  const fromHex = (text) => {
    const clean = String(text).replace(/[^0-9a-f]/gi, "");
    return Uint8Array.from({ length: clean.length >> 1 }, (_, at) => parseInt(clean.slice(at * 2, at * 2 + 2), 16));
  };

  const encodeValue = (kind, value) => {
    const view = (size, write) => {
      const out = new DataView(new ArrayBuffer(size));
      write(out);
      return new Uint8Array(out.buffer);
    };
    switch (kind) {
      case "i":
        return view(4, (v) => v.setInt32(0, Number(value) | 0));
      case "u":
        return view(2, (v) => v.setInt16(0, Number(value)));
      case "y":
        return Uint8Array.of(Number(value) & 255);
      case "b":
        return Uint8Array.of(value === true || value === "true" || value === 1 || value === "1" ? 1 : 0);
      case "l":
        return view(8, (v) => v.setBigInt64(0, BigInt(value)));
      case "f":
        return view(4, (v) => v.setFloat32(0, Number(value)));
      case "d":
        return view(8, (v) => v.setFloat64(0, Number(value)));
      case "s": {
        const text = encoder.encode(String(value));
        if (text.length > MAX_STRING) throw new RangeError(`a string is at most ${MAX_STRING} bytes, this one is ${text.length}`);
        const out = new Uint8Array(LENGTH + text.length);
        new DataView(out.buffer).setUint16(0, text.length);
        out.set(text, LENGTH);
        return out;
      }
      case "x":
        return value instanceof Uint8Array ? value : fromHex(value);
      default:
        throw new Error(`unknown type ${kind}`);
    }
  };

  const partText = (kind, value) => {
    if (kind === "s") return JSON.stringify(String(value));
    if (kind !== "x") return String(value);
    return typeof value == "string" ? value.replace(/[^0-9a-f]/gi, "") : hex(value);
  };
  const sizeAt = (packet, kind) => {
    if (kind !== "s") return SIZES[kind];
    packet.need(LENGTH);
    return LENGTH + packet.view().getUint16(packet.position);
  };

  class Packet {
    constructor(bytes = new Uint8Array(), { id = -1, name = "", direction = "" } = {}) {
      this.bytes = Uint8Array.from(bytes);
      this.id = id;
      this.name = name;
      this.direction = direction;
      this.position = 0;
      this.changed = false;
    }

    static of(direction, name, ...values) {
      const packet = new Packet(new Uint8Array(), { direction, name });
      for (const value of values) packet.append(value);
      return packet;
    }

    get length() {
      return this.bytes.length;
    }

    get available() {
      return this.bytes.length - this.position;
    }

    reset(at = 0) {
      this.position = at;
      return this;
    }

    skip(count) {
      this.position += count;
      return this;
    }

    view() {
      return new DataView(this.bytes.buffer, this.bytes.byteOffset, this.bytes.byteLength);
    }

    need(size) {
      if (this.position + size > this.bytes.length) throw new RangeError(`the packet ends at ${this.bytes.length}, reading ${size} bytes at ${this.position}`);
    }

    take(size, read) {
      this.need(size);
      const value = read(this.view(), this.position);
      this.position += size;
      return value;
    }

    readInt() {
      return this.take(4, (v, at) => v.getInt32(at));
    }
    readShort() {
      return this.take(2, (v, at) => v.getInt16(at));
    }
    readByte() {
      return this.take(1, (v, at) => v.getInt8(at));
    }
    readBool() {
      return this.take(1, (v, at) => v.getUint8(at) !== 0);
    }
    readLong() {
      const value = this.take(8, (v, at) => v.getBigInt64(at));
      return Number.isSafeInteger(Number(value)) ? Number(value) : value;
    }
    readFloat() {
      return this.take(4, (v, at) => v.getFloat32(at));
    }
    readDouble() {
      return this.take(8, (v, at) => v.getFloat64(at));
    }
    readString() {
      const size = this.take(LENGTH, (v, at) => v.getUint16(at));
      this.need(size);
      const text = decoder.decode(this.bytes.subarray(this.position, this.position + size));
      this.position += size;
      return text;
    }
    readBytes(count = this.available) {
      this.need(count);
      const out = this.bytes.slice(this.position, this.position + count);
      this.position += count;
      return out;
    }

    read(spec) {
      return [...String(spec)].map((kind) => {
        if (!READERS[kind]) throw new Error(`unknown type ${kind}`);
        return this[READERS[kind]]();
      });
    }

    peek(spec) {
      const at = this.position;
      try {
        return this.read(spec);
      } finally {
        this.position = at;
      }
    }

    splice(at, remove, insert) {
      const out = new Uint8Array(this.bytes.length - remove + insert.length);
      out.set(this.bytes.subarray(0, at));
      out.set(insert, at);
      out.set(this.bytes.subarray(at + remove), at + insert.length);
      this.bytes = out;
      this.changed = true;
    }

    write(kind, value) {
      const data = encodeValue(kind, value);
      this.splice(this.position, 0, data);
      this.position += data.length;
      return this;
    }

    append(value, kind) {
      const at = this.position;
      this.position = this.bytes.length;
      this.write(kind ?? Packet.kindOf(value), value?.value ?? value);
      this.position = at;
      return this;
    }

    replace(kind, value) {
      const at = this.position;
      const size = sizeAt(this, kind);
      if (size === undefined) throw new Error(`unknown type ${kind}`);
      this.need(size);
      const data = encodeValue(kind, value);
      this.splice(at, size, data);
      this.position = at + data.length;
      return this;
    }

    replaceInt(value) {
      return this.replace("i", value);
    }
    replaceString(value) {
      return this.replace("s", value);
    }
    replaceBool(value) {
      return this.replace("b", value);
    }
    replaceShort(value) {
      return this.replace("u", value);
    }
    replaceLong(value) {
      return this.replace("l", value);
    }

    setBytes(bytes) {
      this.bytes = Uint8Array.from(bytes);
      this.position = 0;
      this.changed = true;
      return this;
    }

    clone() {
      const copy = new Packet(this.bytes, this);
      copy.position = this.position;
      return copy;
    }

    hex(separator = " ") {
      return hex(this.bytes, separator);
    }

    toExpression(parts) {
      const head = `{${this.direction || "out"}:${this.name || this.id}}`;
      if (!parts) return this.bytes.length ? `${head}{x:${hex(this.bytes)}}` : head;
      return head + parts.map(([kind, value]) => `{${kind}:${partText(kind, value)}}`).join("");
    }

    static kindOf(value) {
      if (typeof value == "string") return "s";
      if (typeof value == "boolean") return "b";
      if (typeof value == "bigint") return "l";
      if (value instanceof Uint8Array) return "x";
      const kind = value?.constructor?.name ?? "";
      if (/Short/.test(kind)) return "u";
      if (/Byte/.test(kind)) return "y";
      if (/Long/.test(kind)) return "l";
      if (typeof value == "number") return Number.isInteger(value) ? "i" : "d";
      throw new Error(`no packet type for ${value}`);
    }

    static parse(text) {
      const tokens = [...String(text).matchAll(/\{([a-z]+):((?:"(?:[^"\\]|\\.)*")|[^}]*)\}/g)];
      if (!tokens.length) throw new Error('write {out:Name} or {in:Name} first, then values like {i:1}{s:"text"}{b:true}');
      const [first, ...rest] = tokens;
      const direction = first[1] === "in" ? "in" : first[1] === "out" || first[1] === "h" ? "out" : null;
      if (!direction) throw new Error("the first part must be {out:…} or {in:…}");
      const target = first[2].trim();
      const packet = new Packet(new Uint8Array(), /^-?\d+$/.test(target) ? { direction, id: Number(target) } : { direction, name: target });
      const parts = [];
      for (const [, kind, raw] of rest) {
        if (!TYPES[kind]) throw new Error(`unknown part {${kind}:…}`);
        const value = raw.trim();
        const plain = kind === "s" ? (value.startsWith('"') ? JSON.parse(value) : value) : value;
        packet.append(plain, kind);
        parts.push([kind, plain]);
      }
      packet.parts = parts;
      packet.changed = false;
      return packet;
    }
  }

  Packet.TYPES = TYPES;
  Packet.hex = hex;
  Packet.fromHex = fromHex;
  oc.Packet = Packet;
})();
