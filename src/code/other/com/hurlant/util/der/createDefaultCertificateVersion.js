function createDefaultCertificateVersion() {
  let sequence = new Sequence(0, 0);
  let integer = new Integer(2, 1, Hex.toArray("00"));
  sequence.push(integer);
  sequence.version = integer;
  return sequence;
}
__name(createDefaultCertificateVersion, "createDefaultCertificateVersion");
