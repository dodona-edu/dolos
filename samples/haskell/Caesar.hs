import Data.Char (chr, isAsciiLower, isAsciiUpper, ord)

shift :: Int -> Char -> Char
shift key c
  | isAsciiUpper c = rotate 'A'
  | isAsciiLower c = rotate 'a'
  | otherwise = c
  where
    rotate base = chr (ord base + (ord c - ord base + key) `mod` 26)

caesar :: Int -> String -> String
caesar key = map (shift key)

main :: IO ()
main = do
  let message = "The quick brown fox jumps over the lazy dog"
      encoded = caesar 3 message
  putStrLn encoded
  putStrLn (caesar (-3) encoded)
