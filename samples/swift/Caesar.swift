func shift(_ character: Character, by key: Int) -> Character {
    guard let ascii = character.asciiValue, character.isLetter else {
        return character
    }
    let base = character.isUppercase ? UInt8(ascii: "A") : UInt8(ascii: "a")
    let offset = ((Int(ascii - base) + key) % 26 + 26) % 26
    return Character(Unicode.Scalar(base + UInt8(offset)))
}

func caesar(_ text: String, key: Int) -> String {
    String(text.map { shift($0, by: key) })
}

let message = "The quick brown fox jumps over the lazy dog"
let encoded = caesar(message, key: 3)
print(encoded)
print(caesar(encoded, key: -3))
