int shiftCode(int code, int key) {
  for (final base in ['A'.codeUnitAt(0), 'a'.codeUnitAt(0)]) {
    if (code >= base && code < base + 26) {
      return base + (code - base + key) % 26;
    }
  }
  return code;
}

String caesar(String text, int key) =>
    String.fromCharCodes(text.codeUnits.map((code) => shiftCode(code, key)));

void main() {
  const message = 'The quick brown fox jumps over the lazy dog';
  final encoded = caesar(message, 3);
  print(encoded);
  print(caesar(encoded, -3));
}
