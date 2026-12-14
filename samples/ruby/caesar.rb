def caesar(text, key)
  alphabet = ('a'..'z').to_a.join
  shifted = alphabet.chars.rotate(key).join
  text.tr(alphabet + alphabet.upcase, shifted + shifted.upcase)
end

message = 'The quick brown fox jumps over the lazy dog'
encoded = caesar(message, 3)
puts encoded
puts caesar(encoded, -3)
