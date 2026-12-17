fun caesar(text: String, key: Int): String =
    text.map { c ->
        when (c) {
            in 'A'..'Z' -> 'A' + (c - 'A' + key).mod(26)
            in 'a'..'z' -> 'a' + (c - 'a' + key).mod(26)
            else -> c
        }
    }.joinToString("")

fun main() {
    val message = "The quick brown fox jumps over the lazy dog"
    val encoded = caesar(message, 3)
    println(encoded)
    println(caesar(encoded, -3))
}
