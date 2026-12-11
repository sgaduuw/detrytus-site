# The machine plays higher or lower with itself: it looks for a secret
# number from -13 to 13, all that three trits can hold, by guessing halfway
# each time. /instructions/ on the site shows the two lines at its heart.
#
#     detrytus run examples/guess.s

        .equ  SECRET,      5
        .equ  CONSOLE_OUT, -19683
        .equ  POWER_OFF,   -39366

start:
        li    s0, -13           # the secret is no lower than this
        li    s1, 13            # and no higher than this
        li    a1, SECRET
        li    t1, 2
guess:
        add   a0, s0, s1
        div   a0, a0, t1        # halfway
        cmp   t0, a0, a1        # a0 the guess, a1 the secret: -, 0 or +
        br3   t0, higher, lower # - too low, + too high; 0 carries on: found it
        la    t2, say_found
        call  say
        li    t3, POWER_OFF
        sw    zero, 0(t3)
higher:
        addi  s0, a0, 1
        la    t2, say_higher
        call  say
        j     guess
lower:
        addi  s1, a0, -1
        la    t2, say_lower
        call  say
        j     guess

# Print the text at t2.
say:
        li    t3, CONSOLE_OUT
next:
        lt    t4, 0(t2)
        beqz  t4, said
        sw    t4, 0(t3)
        addi  t2, t2, 1
        j     next
said:
        ret

say_found:  .string "found\n"
say_higher: .string "higher\n"
say_lower:  .string "lower\n"
