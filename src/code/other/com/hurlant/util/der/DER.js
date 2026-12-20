var DER = class DER {
  static {
    __name(this, "DER");
  }
  static indent = "";
  static parse(input, template = null) {
    let typeTag = input.readUnsignedByte();
    let isConstructed = (typeTag & 32) !== 0;
    typeTag &= 31;
    let length = input.readUnsignedByte();
    if (length >= 128) {
      let lengthByteCount = length & 127;
      for (length = 0; lengthByteCount-- > 0;) length = (length << 8) | input.readUnsignedByte();
    }
    switch (typeTag) {
      case 0:
      case 16: {
        let endPosition = input.position + length;
        let sequence = new Sequence(typeTag, length);
        let remainingTemplate = Array.isArray(template) ? [...template] : null;
        for (; input.position < endPosition;) {
          let templateItem = remainingTemplate?.shift();
          for (; templateItem?.optional && Array.isArray(templateItem.value) !== DER.isConstructedType(input);) {
            sequence.push(templateItem.defaultValue ?? null);
            sequence[String(templateItem.name)] = templateItem.defaultValue ?? null;
            templateItem = remainingTemplate?.shift();
          }
          if (templateItem != null) {
            let itemName = String(templateItem.name ?? "");
            if (templateItem.extract) {
              let elementLength = DER.peekElementLength(input);
              let byteArray = new ByteArray();
              input.readBytes(byteArray, 0, elementLength);
              sequence[`${itemName}_bin`] = byteArray;
              byteArray.position = 0;
              input.position -= elementLength;
            }
            let parsedItem = DER.parse(input, templateItem.value ?? null);
            sequence.push(parsedItem);
            sequence[itemName] = parsedItem;
          } else sequence.push(DER.parse(input));
        }
        return sequence;
      }
      case 17: {
        let endPosition = input.position + length;
        let derSet = new DerSet(typeTag, length);
        for (; input.position < endPosition;) derSet.push(DER.parse(input));
        return derSet;
      }
      case 2: {
        let byteArray = new ByteArray();
        input.readBytes(byteArray, 0, length);
        byteArray.position = 0;
        return new Integer(typeTag, length, byteArray);
      }
      case 6: {
        let byteArray = new ByteArray();
        input.readBytes(byteArray, 0, length);
        byteArray.position = 0;
        return new ObjectIdentifier(typeTag, length, byteArray);
      }
      case 3:
        if ((input.toUint8Array()[input.position] ?? 0) === 0) {
          input.position++;
          length--;
        }
      case 4: {
        let byteString = new ByteString(typeTag, length);
        input.readBytes(byteString, 0, length);
        return byteString;
      }
      case 5:
        return null;
      case 19: {
        let printableString = new PrintableString(typeTag, length);
        printableString.setString(input.readUTFBytes(length));
        return printableString;
      }
      case 20:
      case 34: {
        let printableString = new PrintableString(typeTag, length);
        printableString.setString(input.readUTFBytes(length));
        return printableString;
      }
      case 23: {
        let utcTime = new UTCTime(typeTag, length);
        utcTime.setUTCTime(input.readUTFBytes(length));
        return utcTime;
      }
      default: {
        let byteString = new ByteString(typeTag, length);
        if (isConstructed) {
          let byteArray = new ByteArray();
          for (input.readBytes(byteArray, 0, length), byteArray.position = 0; byteArray.bytesAvailable > 0;)
            byteString.writeBytes(DER.parse(byteArray) ?? new ByteArray());
          byteString.position = 0;
          return byteString;
        }
        input.readBytes(byteString, 0, length);
        return byteString;
      }
    }
  }
  static wrapDER(typeTag, content) {
    let byteArray = new ByteArray();
    let length = content.length;
    byteArray.writeByte(typeTag);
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
    byteArray.writeBytes(content);
    byteArray.position = 0;
    return byteArray;
  }
  static peekElementLength(input) {
    let position = input.position;
    input.position++;
    let elementLength = input.readUnsignedByte();
    if (elementLength >= 128) {
      let lengthByteCount = elementLength & 127;
      for (elementLength = 0; lengthByteCount-- > 0;) elementLength = (elementLength << 8) | input.readUnsignedByte();
    }
    elementLength += input.position - position;
    input.position = position;
    return elementLength;
  }
  static isConstructedType(input) {
    return ((input.toUint8Array()[input.position] ?? 0) & 32) !== 0;
  }
};
