function applyTransparencyKey(data, channels, key) {
  if (channels === 1) {
    let ArrayType = data.constructor;
    let output = new ArrayType((data.length / channels) * 2);
    let opaqueAlpha = data instanceof Uint16Array ? 65535 : 255;
    let keyValue = key[0] ?? 0;
    let readIndex = 0;
    let writeIndex = 0;
    for (; readIndex < data.length;) {
      let value = data[readIndex++] ?? 0;
      output[writeIndex++] = value;
      output[writeIndex++] = value === keyValue ? 0 : opaqueAlpha;
    }
    return { channels: 2, data: output };
  }
  if (channels === 3) {
    let ArrayType = data.constructor;
    let output = new ArrayType((data.length / channels) * 4);
    let opaqueAlpha = data instanceof Uint16Array ? 65535 : 255;
    let readIndex = 0;
    let writeIndex = 0;
    for (; readIndex < data.length;) {
      let red = data[readIndex++] ?? 0;
      let green = data[readIndex++] ?? 0;
      let blue = data[readIndex++] ?? 0;
      output[writeIndex++] = red;
      output[writeIndex++] = green;
      output[writeIndex++] = blue;
      output[writeIndex++] =
        red === (key[0] ?? 0) && green === (key[1] ?? 0) && blue === (key[2] ?? 0) ? 0 : opaqueAlpha;
    }
    return { channels: 4, data: output };
  }
  return { channels, data };
}
__name(applyTransparencyKey, "applyTransparencyKey_");
