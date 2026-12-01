var Type = class {
  static {
    __name(this, "Type");
  }
  static TLS_CERT = [
    {
      name: "signedCertificate",
      extract: true,
      value: [
        {
          name: "versionHolder",
          optional: true,
          value: [{ name: "version" }],
          defaultValue: createDefaultCertificateVersion(),
        },
        { name: "serialNumber" },
        { name: "signature", value: [{ name: "algorithmId" }] },
        { name: "issuer", extract: true, value: [{ name: "type" }, { name: "value" }] },
        { name: "validity", value: [{ name: "notBefore" }, { name: "notAfter" }] },
        { name: "subject", extract: true, value: [] },
        {
          name: "subjectPublicKeyInfo",
          value: [{ name: "algorithm", value: [{ name: "algorithmId" }] }, { name: "subjectPublicKey" }],
        },
        { name: "extensions", value: [] },
      ],
    },
    { name: "algorithmIdentifier", value: [{ name: "algorithmId" }] },
    { name: "encrypted", value: null },
  ];
  static CERTIFICATE = [
    {
      name: "tbsCertificate",
      value: [
        { name: "tag0", value: [{ name: "version" }] },
        { name: "serialNumber" },
        { name: "signature" },
        { name: "issuer", value: [{ name: "type" }, { name: "value" }] },
        { name: "validity", value: [{ name: "notBefore" }, { name: "notAfter" }] },
        { name: "subject" },
        { name: "subjectPublicKeyInfo", value: [{ name: "algorithm" }, { name: "subjectPublicKey" }] },
        { name: "issuerUniqueID" },
        { name: "subjectUniqueID" },
        { name: "extensions" },
      ],
    },
    { name: "signatureAlgorithm" },
    { name: "signatureValue" },
  ];
  static RSA_PUBLIC_KEY = [{ name: "modulus" }, { name: "publicExponent" }];
  static RSA_SIGNATURE = [{ name: "algorithm", value: [{ name: "algorithmId" }] }, { name: "hash" }];
};
