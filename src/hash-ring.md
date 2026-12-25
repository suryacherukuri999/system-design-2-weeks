title: Consistent hashing: a ring that finds the machine
sum: Why "hash and divide" breaks when a machine comes or goes, and how a circle keeps almost everything in its place.
words: consistent hashing ring virtual nodes modulo rehash hash slots redis cluster add remove node
---
You have a million keys and three machines. For each key you must be able to say **which machine has it**: quickly, and always with the same answer. That is easy. But when a machine is added or dies, as little as possible should move. That is the hard part, and interviewers love it.

## Dividing works, until a machine is added
From the last lesson: divide the hash by the number of machines, and the rest says which machine. Now you add a fourth one, and everybody divides by 4 instead of 3.

::cells The red keys must move to another machine
row Key: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11
row 3 machines: 0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2
row 4 machines: 0:ok, 1:ok, 2:ok, 3:hot, 0:hot, 1:hot, 2:hot, 3:hot, 0:hot, 1:hot, 2:hot, 3:hot
::

9 of 12 keys move, that is 75%. If this is a cache, three of four questions suddenly find nothing, and all of them run to the database at the same moment. If it is a database, terabytes must be copied. And the same happens when a machine **dies**, which you did not even choose.

> ex: Coats at a party|There are three rooms for coats, and the rule is "the number of your ticket, shared out over 3 rooms". Then a fourth room opens, and the rule becomes "over 4 rooms". Now most coats hang in the wrong room, and somebody must carry them all night. A better rule moves only the few coats that go into the new room.

## The idea: put everything on a circle
Do not divide by the number of machines at all. This idea has the name **consistent hashing**.

1. Take a circle with numbers, say from 0 to 359, like degrees.
2. Hash the name of each machine. The result is its place on the circle.
3. Hash each key. That is the place of the key.
4. A key belongs to the **first machine you meet when you walk clockwise**.

::ring Four machines, five keys. Each key walks clockwise
nodes: A@40, B@130, C@220, D@310
keys: k1@10>A, k2@70>B, k3@160>C, k4@200>C, k5@330>A
::

k5 sits at 330. Clockwise there is no machine until the end of the circle, so it goes on at 0 and meets A at 40. The circle has no end.

### A machine joins
E comes to place 180, between B and C. Only the keys between B and E change their owner. All others stay where they are.

::ring E is new. Only k3 moves
nodes: A@40, B@130, E@180, C@220, D@310
keys: k1@10>A, k2@70>B, k3@160>E, k4@200>C, k5@330>A
new: E
::

### A machine dies
B is gone. Its keys walk on to the next machine. Nobody else notices.

::ring B is gone. Only k2 moves
nodes: A@40, C@220, D@310
keys: k1@10>A, k2@70>C, k3@160>C, k4@200>C, k5@330>A
gone: B@130
::

::bars From 9 to 10 machines, with 1 million keys
Hash and divide | about 900,000 move | 900 | hot
The ring | about 100,000 move | 100 | good
::

You cannot do better than that: the new machine must get its tenth from somewhere.

## The weak side, and the cure
The places are random. With few machines, some parts of the circle are large and some are small:

::ring Bad luck: A gets more than half of the circle
nodes: A@300, B@20, C@60, D@100
keys: k1@150>A, k2@200>A, k3@260>A, k4@40>C, k5@330>B
::

And when a machine dies, **all** its work falls on one neighbour. That one may fall too.

The cure: each machine stands on the ring many times, often 100 times or more. These extra places are called **virtual nodes**. The machine A is hashed as "A-1", "A-2", "A-3" and so on.

::ring Three machines, three places each: small mixed pieces
nodes: A1@15, C1@50, B1@85, A2@125, B2@165, C2@210, A3@245, C3@290, B3@330
keys: k1@30>C1, k2@100>A2, k3@180>C2, k4@270>C3
::
::stack What virtual nodes change
cols: | One place each | Many places each
{plain} Size of the pieces | Very different | Nearly the same
{plain} A machine dies | One neighbour gets everything | All others get a little
{plain} A machine joins | It relieves one other | It relieves everybody a little
{plain} A machine twice as strong | Not possible | Give it twice as many places
::

## In the program it is only a sorted list
Nobody draws a circle inside a computer. It is a **sorted list of numbers**, and the search is "the first number that is not smaller than mine". With 10 machines and 100 places each, the list has 1,000 numbers. A search takes about 10 steps, so it costs almost nothing.

## The simpler sister: many small boxes
Cut the data into many small boxes from the beginning, far more than you have machines. A list says which machine holds which boxes. A key never changes its box. Only whole boxes move.

::cells 12 boxes, first on 3 machines, then on 4
row Before: A:cool, A:cool, A:cool, A:cool, B:warm, B:warm, B:warm, B:warm, C:ok, C:ok, C:ok, C:ok
row After: A:cool, A:cool, A:cool, D:hot, B:warm, B:warm, B:warm, D:hot, C:ok, C:ok, C:ok, D:hot
::

Redis Cluster does it this way, with 16,384 boxes (it calls them slots).

> warn: What it cannot do|The ring shares out the **keys** evenly, not the **work**. If one single key gets a million requests per second, its machine is in trouble, ring or no ring.

!! With dividing, a new machine moves nearly all keys. With the ring only a small part moves: one out of N.
!! Each machine has many places on the ring. So the parts are even, and the work of a dead machine is spread over all others.
!! Inside it is only a sorted list and a quick search.

?? Who owns a key on the ring?
The first machine you meet clockwise from the place of the key.
?? 1 million keys, 19 machines, and one more joins. About how many keys move?
About 1,000,000 / 20 = 50,000. With dividing it would be about 950,000.
?? Why does each machine get many places?
So that the parts are nearly the same size, and the work of a dead machine is shared by all others.
?? What is the difference between the ring and small boxes?
On the ring the hash decides who owns a key. With boxes a list decides, so people can move a box by hand.
?? Does the ring help against one very popular key?
No. This key still lives on one machine. It needs copies, or a cache in front.
