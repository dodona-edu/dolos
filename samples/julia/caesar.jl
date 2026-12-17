function caesar(text::AbstractString, key::Integer)
    map(text) do c
        if 'A' <= c <= 'Z'
            'A' + mod(c - 'A' + key, 26)
        elseif 'a' <= c <= 'z'
            'a' + mod(c - 'a' + key, 26)
        else
            c
        end
    end
end

message = "The quick brown fox jumps over the lazy dog"
encoded = caesar(message, 3)
println(encoded)
println(caesar(encoded, -3))
