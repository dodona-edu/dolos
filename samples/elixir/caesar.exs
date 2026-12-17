defmodule Caesar do
  def encode(text, key) do
    text
    |> String.to_charlist()
    |> Enum.map(&shift(&1, key))
    |> List.to_string()
  end

  def decode(text, key), do: encode(text, -key)

  defp shift(char, key) when char in ?A..?Z, do: ?A + Integer.mod(char - ?A + key, 26)
  defp shift(char, key) when char in ?a..?z, do: ?a + Integer.mod(char - ?a + key, 26)
  defp shift(char, _key), do: char
end

message = "The quick brown fox jumps over the lazy dog"
encoded = Caesar.encode(message, 3)
IO.puts(encoded)
IO.puts(Caesar.decode(encoded, 3))
