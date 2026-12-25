title: Unique ids: numbers that nobody else has
sum: Every order, photo and message needs its own number. Easy with one database, tricky with a hundred servers. Four ways, and which one to take.
words: unique id auto increment uuid v4 v7 snowflake ticket server id generator block range sortable clock
---
With one database it is simple: it counts 1, 2, 3. But now there are ten shards and a hundred app servers. Who counts?

::seq Two servers, the same number
Server 1 | Server 2 | Database
0: last number was 7, so mine is 8
1: last number was 7, so mine is 8
0>2: save order 8
1=>2: save order 8 || refused, or worse: written over
::

## What do we want from such a number?
::stack Four wishes, not always all of them
cols: Wish | Why
{good} **Really unique** | Two orders with one number is a disaster
{tcp} **Sorted by time** | New rows land at the end of the [index](indexes.html), and "newest first" is free
{eth} **Short** | It stands in every row and every index. 8 bytes are nicer than 16
{app} **Hard to guess** | From `/orders/1001` anybody can guess `/orders/1002`
::

You do not always need all four. Say which ones matter for your question.

## Way 1: the database counts
1, 2, 3, 4. Short, sorted, simple. Take it as long as one database takes all the writes. With shards it fails, because each shard would count for itself. And everybody can read your business from it: order 5,000 yesterday and 5,300 today, so you sell 300 a day.

## Way 2: throw the dice (UUID)
A **UUID** has 128 bits. In version 4, 122 of them are pure chance. That is so many that two equal ones practically never happen. Every server makes them alone, without asking anybody.

::cells This is what it looks like: 32 signs, each 0 to 9 or a to f
row UUID: 5a1fe4cc-529d-, 4:hot, 6b7-980f-8bc16e271ec4
brace 0: chance
brace 1: "version 4"
brace 2: more chance
::

The weak side: it is long (16 bytes), and not sorted. You know from yesterday that an index is a sorted tree. Random numbers land everywhere in it:

::cells Where do 6 new rows land?
row Sorted numbers: full:dim, full:dim, full:dim, full:dim, full:dim, 6 new:ok
row Random numbers: new:hot, new:hot, new:hot, new:hot, new:hot, new:hot
brace 0-5: six pages to load and write instead of one
::

The cure is **UUID version 7**: the time stands in front, the chance behind. New numbers are always larger than old ones, so they land at the end.

::bits UUID version 7, 128 bits (each row 32 bits)
width: 32
Time in milliseconds (first 32 bits):32
Time (16 more):16 | Version:4 | Chance:12
2 fixed bits, then chance:32
Chance:32
::

This is a very good normal choice today. Simple, no extra machine, friendly to the index.

## Way 3: a ticket office
One small service hands out numbers. To be quick, it gives whole **blocks**, not single numbers.

::seq Blocks of 1,000
Server 1 | Ticket office | Server 2
0>1: a block, please
1>0: 1 to 1000
2>1: a block, please
1>2: 1001 to 2000
0: 1, 2, 3 ... without asking again
2: 1001, 1002, 1003 ...
::

You know this from the short links. If a server dies, the rest of its block is lost. That does not matter: the numbers must be unique, not complete.

## Way 4: Snowflake, a number with a plan
Twitter invented it. One number of 64 bits, made of three parts:

::bits 64 bits in two rows of 32
width: 32
0:1 | Milliseconds since a start day (first 31 of 41):31
time (10 more):10 | Machine:10 | Counter:12
::

| Part | Bits | That gives |
| Always 0 | 1 | the number is never negative |
| Time in milliseconds | 41 | about 69 years |
| Number of the machine | 10 | 1,024 machines |
| Counter | 12 | 4,096 numbers in one millisecond, for each machine |

So each machine can make about 4 million numbers per second, and never asks anybody. The time stands in front, so later numbers are larger.

::cells Later numbers are larger, because the time stands in front
row Number: 5000|7|0:cool, 5000|7|1:cool, 5000|9|0:warm, 5001|2|0:ok, 5002|7|0:ok
brace 0-2: same millisecond
brace 3-4: later
::

The trap is the **clock**. Computer clocks are corrected from time to time, and then they may jump back. Then the same number could come a second time. The cure: remember the last time you used. If the clock shows an earlier one, wait until it has caught up.

## Which one?
::stack Which one?
cols: Way | Size | Sorted by time | Asks somebody? | Use it
{good} **Auto increment** | 8 bytes | Yes | The one database | One database
{ip} **UUID v4** | 16 bytes | No | Nobody | Secret links, made offline
{tcp} **UUID v7** | 16 bytes | Yes | Nobody | Good normal choice
{eth} **Ticket office** | 8 bytes | Roughly | Once per block | Short numbers, short links
{app} **Snowflake** | 8 bytes | Roughly | Nobody (only once for the machine number) | Very many per second
::

> warn: A number is not a lock|Even if nobody can guess an address like `/orders/5a1f...`, the server must still check whether this user may see the order.

## The official words
| They say | It means |
| **Snowflake ID** | Time, machine and counter in 64 bits |
| **Clock skew** | The clock goes back, and numbers could come twice |
| **Range allocation (ticket server)** | Hands out numbers in blocks |

!! With one database I let it count. With many servers I take a UUID version 7 or a Snowflake number.
!! If the time stands in front, new rows land at the end of the index, and "newest first" is free.
!! Numbers must be unique, not complete. So a server may take a whole block and lose the rest.

?? Why are random UUIDs slow as a primary key?
Each new row lands at another place of the index, so many different pages must be loaded and written.
?? What are the three parts of a Snowflake number?
Time (41 bits), machine (10 bits), and a counter inside the millisecond (12 bits).
?? What happens if two machines have the same machine number?
They can make the same number in the same millisecond. So machine numbers must be given out carefully.
?? A server took the block 1 to 1000 and dies at 200. What about the rest?
It is lost, and that is fine. Unique is needed, complete is not.
?? Messages of a chat: which id would you take, and why?
Snowflake or UUID version 7. Sorted by time, so the newest messages lie together, and no server has to ask another one.
