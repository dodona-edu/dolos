use strict;
use warnings;

sub shift_letter {
    my ($letter, $key) = @_;
    my $base = $letter =~ /[A-Z]/ ? ord('A') : ord('a');
    return chr($base + (ord($letter) - $base + $key) % 26);
}

sub caesar {
    my ($text, $key) = @_;
    $text =~ s/([A-Za-z])/shift_letter($1, $key)/ge;
    return $text;
}

my $message = 'The quick brown fox jumps over the lazy dog';
my $encoded = caesar($message, 3);
print "$encoded\n";
print caesar($encoded, -3), "\n";
