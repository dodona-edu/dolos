local function rotate(char, key)
  local base = char:match("%u") and ("A"):byte() or ("a"):byte()
  return string.char(base + (char:byte() - base + key) % 26)
end

local function caesar(text, key)
  return (text:gsub("%a", function(char) return rotate(char, key) end))
end

local message = "The quick brown fox jumps over the lazy dog"
local encoded = caesar(message, 3)
print(encoded)
print(caesar(encoded, -3))
