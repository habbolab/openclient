var EvaWireFormat = class EvaWireFormat {
  static {
    __name(this, "EvaWireFormat");
  }
  static MAX_MESSAGE_LENGTH = 256 * 1024;
  dispose() {}
  encode(messageId, messageArray) {
    let byteArray = new ByteArray();
    byteArray.writeInt(0);
    byteArray.writeShort(messageId);
    for (let value of messageArray ?? [])
      // patch 065-protocol-file
      if (typeof value == "string")
        byteArray.writeUTF(
          globalThis.__ocWords?.sent.get(messageId)?.get(value) ?? globalThis.__ocWords?.out.get(value) ?? value,
        );
      // end patch 065-protocol-file
      else if (typeof value == "number" && Number.isInteger(value)) byteArray.writeInt(value);
      else if (typeof value == "boolean") byteArray.writeBoolean(value);
      else if (value instanceof Short) byteArray.writeShort(value.value);
      else if (value instanceof Byte) byteArray.writeByte(value.value);
      else if (value instanceof Long) {
        let longValue = value.value;
        let negative = longValue < 0;
        if (negative) {
          longValue = -longValue;
        }
        let high = Math.floor(longValue / 4294967296);
        let low = longValue & 4294967295;
        if (negative) {
          high = ~high;
          low = ~(low - 1);
          if (low === 0) {
            high += 1;
          }
        }
        byteArray.writeUnsignedInt(high >>> 0);
        byteArray.writeUnsignedInt(low >>> 0);
      } else if (value instanceof ByteArray) {
        byteArray.writeInt(value.length);
        byteArray.writeBytes(value);
      }
    let length = byteArray.length;
    byteArray.position = 0;
    byteArray.writeInt(length - 4);
    byteArray.position = length;
    return byteArray;
  }
  splitMessages(buffer, connection) {
    let messages = [];
    for (;;) {
      if (buffer.bytesAvailable < 6) return messages;
      let position = buffer.position;
      let messageLength = 0;
      if (connection != null) {
        connection.mark();
        let byteArray = new ByteArray();
        buffer.readBytes(byteArray, 0, 4);
        connection.decipher(byteArray);
        byteArray.position = 0;
        messageLength = byteArray.readInt();
      } else messageLength = buffer.readInt();
      if (messageLength < 2 || messageLength > EvaWireFormat.MAX_MESSAGE_LENGTH)
        throw new Error(`Invalid message length ${messageLength}`);
      if (buffer.bytesAvailable < messageLength) {
        buffer.position = position;
        connection?.reset();
        return messages;
      }
      let byteArray = new ByteArray();
      if (connection != null) {
        let cipheredBytes = new ByteArray();
        buffer.readBytes(cipheredBytes, 0, messageLength);
        connection.decipher(cipheredBytes);
        byteArray.writeBytes(cipheredBytes, 0, messageLength);
      } else buffer.readBytes(byteArray, 0, messageLength);
      byteArray.position = 0;
      let messageId = byteArray.readShort();
      messages.push(new EvaMessageDataWrapper(messageId, byteArray));
    }
  }
};
