title: Geohash: a place becomes a short word
sum: Cut the world in half again and again, and write down each cut. How the word is made, why near places begin with the same letters, and the trap at the border.
words: geohash base32 prefix index neighbours border precision letters box size proximity search redis geoadd
---
Two numbers are hard to sort, one word is easy. **Geohash** makes a word from the two numbers. The Eiffel Tower is `u09tunq`. Let us make this word together.

> ex: An address, read from the large to the small|Europe, France, Paris, Eiffel Tower. Each further word makes the place smaller. Two addresses that begin in the same way lie in the same area.

## Halve, and halve again
Cut the world in the middle. Is the place in the right half? Write 1. In the left half? Write 0. Then cut what is left the other way: upper half 1, lower half 0. And so on, in turns.

::map The first five cuts for Paris
size: 360, 180
px: 640
area 0 0 360 180 [dim]: the world
area 180 0 180 180
area 180 0 180 90
area 180 0 90 90 [cool]
area 180 0 90 45 [warm]
area 180 0 45 45 [hot]
text 90 100: thrown away by cut 1
text 270 135: thrown away by cut 2
text 315 45: thrown away^by cut 3
text 225 68: by cut 4
text 248 22: by cut 5
text 203 14: left over
dot 182.3 41.1 l: Paris
::

`11010` is the number 26. Geohash has 32 signs: the ten digits and most letters. Number 26 is **u**. So five cuts give one letter.

::cells From cuts to a letter
row Cut: 1, 2, 3, 4, 5
row Bit: 1:ok, 1:ok, 0:warm, 1:ok, 0:warm
brace 0-4: 11010 = 26 = "u"
::

Now you have the first letter. It is one of 32 large boxes on the map of the world:

::map The first letter: 32 boxes. Paris lies in "u", Dallas in "9"
size: 360, 180
px: 640
area 0 0 45 45 c: b
area 45 0 45 45 c: c
area 90 0 45 45 c: f
area 135 0 45 45 c: g
area 180 0 45 45 [hot] c: u
area 225 0 45 45 c: v
area 270 0 45 45 c: y
area 315 0 45 45 c: z
area 0 45 45 45 c: 8
area 45 45 45 45 [cool] c: 9
area 90 45 45 45 c: d
area 135 45 45 45 c: e
area 180 45 45 45 c: s
area 225 45 45 45 c: t
area 270 45 45 45 c: w
area 315 45 45 45 c: x
area 0 90 45 45 c: 2
area 45 90 45 45 c: 3
area 90 90 45 45 c: 6
area 135 90 45 45 c: 7
area 180 90 45 45 c: k
area 225 90 45 45 c: m
area 270 90 45 45 c: q
area 315 90 45 45 c: r
area 0 135 45 45 c: 0
area 45 135 45 45 c: 1
area 90 135 45 45 c: 4
area 135 135 45 45 c: 5
area 180 135 45 45 c: h
area 225 135 45 45 c: j
area 270 135 45 45 c: n
area 315 135 45 45 c: p
::

And again: the box "u" is cut into 32 smaller ones, and one of them is `u0`. Then `u09`, then `u09t`. You do not have to do this by hand, every library can do it. But if you can draw the first two cuts on the board, you have shown that you understand it.

## Longer word, smaller box
::stack How large is a box?
cols: Letters | Box | Good for | The Eiffel Tower
{plain} 3 | 156 × 156 km | A whole region | u09
{plain} 4 | 39 × 20 km | A city | u09t
{good} 5 | 4.9 × 4.9 km | "In my part of the city" | u09tu
{good} 6 | 1.2 × 0.6 km | "A short walk away" | u09tun
{plain} 7 | 153 × 153 m | One block | u09tunq
{plain} 9 | 5 × 5 m | One door | u09tunquc
::

The most important lines for the interview are the green ones: **5 letters are about 5 km, 6 letters about 1 km**.

## The gift: a normal index is enough
::tables Three places in Paris begin alike. London does not
[places] name, geohash
Eiffel Tower, **u09t**unq !ok
Louvre, **u09t**vny !ok
Notre-Dame, **u09t**vmr !ok
London, **gcpv**j0d !dim
::

::note One box, one range in the index
CREATE INDEX ON places (geohash); || a normal, sorted index
SELECT * FROM places || give me all places
WHERE geohash LIKE 'u09t%' || that begin with u09t: they stand side by side in the index
::

All words with the same beginning stand side by side in the index, like all names with "Mil" in a telephone book. So one box is one quick look, in any normal database.

## The trap: the border
Sacré-Coeur is only 3 km from the Louvre. But its word begins with `u09w`, not with `u09t`. A border between two boxes runs right through Paris.

::map Near each other, and still in two boxes
size: 100, 56
px: 600
area 0 0 100 28 [cool]: u09w
area 0 28 100 28: u09t
dot 58 20 [hot] r: Sacré-Coeur
dot 56 37 [ok] r: Louvre
dot 38 38 [ok] l: Eiffel Tower
dot 62 42 [ok] r: Notre-Dame
::

> warn: The rule works in one direction only|The same beginning: surely near each other. A different beginning: they may be neighbours all the same.

You know the cure from the last lesson: nine boxes. The names of the eight neighbours can be calculated in a moment.

::map My box and its 8 neighbours cover the whole circle
size: 90, 66
px: 560
area 0 0 30 22 [cool]
area 30 0 30 22 [cool]
area 60 0 30 22 [cool]
area 0 22 30 22 [cool]
area 30 22 30 22 [warm]
area 60 22 30 22 [cool]
area 0 44 30 22 [cool]
area 30 44 30 22 [cool]
area 60 44 30 22 [cool]
circle 54 28 18: 1 km around me
dot 54 28 [hot] b: me
dot 67 33 [ok]
dot 47 17 [ok]
dot 61 39 [ok]
dot 12 9 [dim]
dot 80 58 [dim]
dot 38 56 [dim]
::

## Which length do I take?
Take boxes that are at least as large as your circle. If you take them too small, you need a hundred looks. If they are too large, you get a million places back.

::stack I want everything within 1 km
cols: Letters | The box | What happens
{hot} 7 | 150 metres | More than 100 boxes for one circle
{good} 6 | About 1 km | A few boxes, little to throw away
{good} 5 | About 5 km | 9 boxes, some more places to throw away
{hot} 3 | About 150 km | 9 boxes, and a million places come back
::

::flow One search, from the phone to the list
Phone:c@0,0 | App server:hl@1,0 | Index on geohash:db@2,0
Measure and sort:s@1,1
Phone > App server: here, 1 km
App server > Index on geohash: 9 boxes
Index on geohash > Measure and sort: 140 places
Measure and sort > Phone: 20 nearest
::

## Where geohash is weak
- **All boxes are equally large.** In the desert a box is empty. In the middle of Tokyo the same box holds 50,000 places. This is what the next lesson repairs.
- **The earth is a ball.** Near the poles the boxes become narrower. For one country you can forget this.

You find geohash in many tools. Redis turns each place into such a number, looks into the nine boxes and measures the distance for you, with one command.

## The official words
| They say | It means |
| **Prefix** | The first signs. Same beginning, same area |
| **Precision** | How many signs, so how small the square |
| **Boundary problem** | Two houses side by side with quite different names |
| **Neighbour cells** | The 8 squares around |
| **GEOADD, GEOSEARCH** | The two commands in Redis |

!! Geohash turns two numbers into one word. The same beginning means the same box, so a normal index can find it.
!! 5 letters are about 5 km, 6 letters are about 1 km.
!! Two neighbours can have different words when a border runs between them. So I always ask the eight boxes around, too.

?? How do two numbers become one word?
Halve the world in turns, left and right, then up and down. Each cut gives a 0 or 1, and five of them make one letter.
?? What does one more letter do?
The box is cut into 32 smaller ones.
?? Two shops are 50 metres apart, but their words are completely different. Why?
The border of a box runs between them.
?? Which length do you take for "within 3 km"?
5 letters. The box is larger than the 3 km, so nine boxes are enough.
?? What is the weak point in a large city?
All boxes have the same size. In the city centre one box holds far too many places.
