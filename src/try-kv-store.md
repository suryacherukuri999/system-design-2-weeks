title: Your turn: design a store on many machines
sum: put(key, value) and get(key), on hundreds of machines, and some of them are always dead. Everything of today in one question. 25 minutes.
words: practice design key value store dynamo cassandra distributed cache exercise hints your turn
clock: 25
---
This question is a classic for people who want a job near the infrastructure, and it is the best test for today. From outside it is tiny: two commands. All the work is inside.

> note: The question|"Design a key-value store that runs on many machines. It must always answer, even if some machines are dead."

::seq From outside
Program | The store
0>1: put("cart:7", "lamp, book")
1+>0: done
0>1: get("cart:7")
1+>0: "lamp, book"
0>1: get("cart:7") || five machines have just died
1+>0: "lamp, book"
::

## Your clock
::lanes 25 minutes
x: 0, 5, 10, 15, 20, 25
lane Ask :: 0-0.6 3 min:cool
lane Numbers :: 0.6-1.2 3 min:cool
lane API and data :: 1.2-1.6 2 min:cool
lane Drawing :: 1.6-3 7 min:ok
lane Go deep :: 3-5 10 min:hot
::

When it rings, take two more minutes for the finish: the weakest place, what you would watch, and what you would do next.

## If you ask, you get these answers
::stack The interviewer answers
cols: You ask | They answer
{plain} How much data? | 100 TB
{plain} How large is one value? | At most 10 KB
{plain} How many requests? | 1 million per second, mostly reads
{plain} How quick? | Under 10 ms
{plain} May an answer be old? | Seldom, and only for a moment. Always answering is more important
{plain} One data centre or many? | One city, three buildings
::

## Draw this, and fill the gaps
Five machines stand on the ring. Where does the key go? And where do its copies go?

::ring Who has cart:7, and who has the copies?
nodes: A@0, B@72, C@144, D@216, E@288
keys: cart:7@36>?
::

::flow One write: how many must say yes?
Program:c@0,1 | Any machine:hl@1,1
Copy 1:db@2,0 | Copy 2:db@2,1 | Copy 3:x@2,2
Program > Any machine: put
Any machine > Copy 1
Any machine > Copy 2
Any machine => Copy 3: dead
::

## When the clock has rung
::steps You are good if you have this
How many machines | from the space, and from the requests
How a key finds its machine | and why not "hash and divide"
Where the copies are | and what happens if one building has no power
How many must answer | when writing and when reading
What happens to a machine that was away | for a minute, or for a day
::

!! First I count: does the space or the number of requests decide how many machines I need?
!! Each key needs three things: a machine, copies, and a rule how many copies must answer.
!! The interesting part is not the normal day. It is the day when machines are dead.

?? Hint 1: How many machines?
Say 2 TB fit well on one machine, and one machine answers 20,000 requests per second. Count twice, once for the space and once for the requests. Do not forget the copies.
?? Hint 2: How does a key find its machine?
The ring from today. First machine clockwise.
?? Hint 3: Where do the copies go?
Walk on along the ring. But look out: two of the machines may stand in the same building.
?? Hint 4: How many must answer?
"Always answering" is more important than "never old". Three copies, and two must say yes: what happens when one is dead?
?? Hint 5: A machine was away for ten minutes and comes back. How does it learn what it missed?
Somebody must have kept a note for it. And if it was away for a week? Then two copies must compare themselves without sending everything.
