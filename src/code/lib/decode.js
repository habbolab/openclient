function decode(data, encoding = "utf8") {
  return new TextDecoder(encoding).decode(data);
}
__name(decode, "decode");
