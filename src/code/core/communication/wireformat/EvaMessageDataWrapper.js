var EvaMessageDataWrapper = class {
  static {
    __name(this, "EvaMessageDataWrapper");
  }
  #id;
  #data;
  constructor(id, data) {
    this.#id = id;
    this.#data = data;
  }
  getID() {
    return this.#id;
  }
  readString() {
    // patch 065-protocol-file
    let text = this.#data.readUTF();
    return globalThis.__ocWords?.read.get(this.#id)?.get(text) ?? globalThis.__ocWords?.in.get(text) ?? text;
    // end patch 065-protocol-file
  }
  readInteger() {
    return this.#data.readInt();
  }
  readLong() {
    let high = this.#data.readUnsignedInt();
    let low = this.#data.readUnsignedInt();
    let negative = (high & 2147483648) !== 0;
    if (negative) {
      high = ~high & 2147483647;
      low = ~low + 1;
      if (low === 0) {
        high += 1;
      }
    }
    let result = Number(high) * 4294967296 + low;
    return negative ? -result : result;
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
