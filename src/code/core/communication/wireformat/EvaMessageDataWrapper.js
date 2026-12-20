var EvaMessageDataWrapper = class {
  static {
    __name(this, "EvaMessageDataWrapper");
  }
  #id;
  #data;
  constructor(e, data) {
    this.#id = e;
    this.#data = data;
  }
  getID() {
    return this.#id;
  }
  readString() {
    // patch 065-protocol-file
    let e = this.#data.readUTF();
    return globalThis.__ocWords?.read.get(this.#id)?.get(e) ?? globalThis.__ocWords?.in.get(e) ?? e;
    // end patch 065-protocol-file
  }
  readInteger() {
    return this.#data.readInt();
  }
  readLong() {
    let e = this.#data.readUnsignedInt();
    let r = this.#data.readUnsignedInt();
    let t = (e & 2147483648) !== 0;
    if (t) {
      e = ~e & 2147483647;
      r = ~r + 1;
      if (r === 0) {
        e += 1;
      }
    }
    let i = Number(e) * 4294967296 + r;
    return t ? -i : i;
  }
  readBoolean() {
    return this.#data.readBoolean();
  }
  readShort() {
    return this.#data.readShort();
  }
  readByte() {
    return this.#data.readByte();
  }
  readFloat() {
    return this.#data.readFloat();
  }
  readDouble() {
    return this.#data.readDouble();
  }
  get bytesAvailable() {
    return this.#data.bytesAvailable;
  }
  toString() {
    return `id=${this.#id}, pos=${this.#data.position}, data=${byteArrayToHexString(this.#data)}`;
  }
};
