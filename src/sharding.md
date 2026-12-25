title: Sharding: the data cut over many machines
sum: When one machine is too small, each one keeps a part. How to choose the column to cut by, how a row is found again, and what becomes harder.
words: sharding partitioning shard key partition key router range hash hot shard hot partition hot key scatter gather cross shard join resharding
---
Copies help when many people **read**. They do not help when there is too much to **write** or to **store**, because every copy must take everything. Then the data is cut into pieces. This is called **sharding**, or **partitioning**. Each piece is a **shard**, and each shard lives on its own machine.

> ex: A library in four buildings|One building is full. So authors A to F go to the first building, G to M to the second, and so on. Each building is small and quick again. But you need a sign at the entrance that says where to go.

## First try the easier things
Cutting makes everything else harder. So say this order in the interview:

::steps Before you cut
Better questions and indexes | Often 100 times quicker, for free
A bigger machine | More memory and processor cores. This goes surprisingly far
A cache | Takes most of the reads away
Copies for reading | For the rest of the reads
Move old data out | Orders from years ago into cheap storage
Sharding | Only when writes or size are still too much
::

## The shard key
One column decides where a row lives: the **shard key** (also: partition key). A small part in front, the **router**, looks at it and sends the question to the right machine.

::tables Cut by the id: odd numbers to A, even numbers to B
[shard A] id, name, city, photo
1, Anna, Dallas, 2 MB !cool
3, Cara, Dallas, 1 MB !cool
[shard B] id, name, city, photo
2, Ben, Austin, 3 MB !warm
4, Dev, Paris, 2 MB !warm
::
::flow The router knows who has what
App servers:s@0,1 | Router:lb@1,1
Shard A:db@2,0
Shard B:db@2,1
Shard C:db@2,2
App servers > Router: user 42?
Router > Shard A
Router => Shard B: 42 is here
Router > Shard C
::

## Two ways to decide
### By range
::cells Names from A to Z, cut into four
row Shard: A to F:cool, G to M:warm, N to S:ok, T to Z:hot
brace 0: Anna, Ben
brace 1: Hugo, Kim
brace 2: Omar, Rao
brace 3: Zoe
::

Neighbours stay together. "All names from K to L" asks only one machine. But it is easily uneven. If the key is the **date**, every new row goes to the last shard. That one burns, and the others sleep. This is called a **hot shard** (or hot partition).

### By hash
A **hash function** turns any key into a number that looks random, and always the same one for the same key. Divide it by 4, and the rest says which shard.

::cells hash(id), and the rest after dividing by 4
row User: 41, 42, 43, 44, 45, 46
row Hash: 918, 203, 777, 610, 124, 351
row Shard: 2:ok, 3:hot, 1:warm, 2:ok, 0:cool, 3:hot
::

It spreads evenly by itself. But neighbours are torn apart: "all users from 41 to 46" must ask every shard.

And when a fifth machine comes, you divide by 5. Then four of five rows must move to another machine. Moving the pieces is called **resharding**. The next lesson makes it cheap.

## How to choose the key
Three questions. The key is good if you say yes three times:

1. Does it have **many different values**? A country has 200, a user id has millions.
2. Is it **evenly used**? No value with half of all the traffic.
3. Is it in **nearly every question**? Otherwise all shards must be asked.

::stack Good and bad choices
cols: System | Good key | Bad key
{plain} Chat | Chat id: all messages of a chat together | Time: everything new hits one shard
{plain} Shop with many sellers | Seller id, or order id | Status: only 4 values
{plain} Photo app | User id: a profile is one shard | Country: far too uneven
{plain} Sensors | Sensor id plus the day | Day alone: today burns
::

## What becomes harder
### A question without the key
"All users in Dallas", but the shards are cut by user id. The router must ask **everybody** and put the answers together.

::flow Scatter and gather: the slowest one decides
Router:lb@0,1 | Merge:hl@2,1 | Answer after 480 ms:ok@3,1
Shard A, 9 ms:db@1,0
Shard B, 11 ms:db@1,1
Shard C, 480 ms:bad@1,2
Router > Shard A, 9 ms
Router > Shard B, 11 ms
Router > Shard C, 480 ms
Shard A, 9 ms > Merge
Shard B, 11 ms > Merge
Shard C, 480 ms > Merge
Merge > Answer after 480 ms
::

So one slow machine makes the whole answer slow. If this question comes often, keep a second copy of the data that is cut by city. Writing then costs more.

### Joins and transactions
A join over two shards goes through the network, and a transaction over two shards needs special care (day 11). So keep together what belongs together: a user **and** the orders of this user, both cut by the user id.

### One key is too popular
Even with a perfect hash, one key can get too much. A star gets 50,000 likes per second on one photo, and all of them hit one shard.

::flow Cut the hot key into ten
Likes of photo 12:c@0,1 | Dice, 0 to 9:hl@1,1
12 part 0:db@2,0
12 part 1:db@2,1
12 part 9:db@2,2
Add all ten:ok@3,1
Likes of photo 12 > Dice, 0 to 9
Dice, 0 to 9 > 12 part 0
Dice, 0 to 9 > 12 part 1
Dice, 0 to 9 > 12 part 9
12 part 0 ~> Add all ten
12 part 1 ~> Add all ten
12 part 9 ~> Add all ten
::

For writes: spread the key over ten places and add them up when reading. For reads: a cache in front. This is called a **hot key**, and you will meet it often.

## Pieces and copies together
Real systems do both. Each shard has its own leader and its own followers. If one machine dies, only the users of this shard notice, and only for some seconds.

::flow Three shards, each with one copy
Leader A:hl@0,0 | Leader B:hl@1,0 | Leader C:hl@2,0
Follower of A:db@0,1 | Follower of B:db@1,1 | Follower of C:db@2,1
Leader A > Follower of A
Leader B > Follower of B
Leader C > Follower of C
zone Shard A@0,0,0,1
zone Shard B@1,0,1,1
zone Shard C@2,0,2,1
::

> note: Partition or shard?|Many books use both words for the same thing. Often "partition" means pieces **inside one machine**, for example one piece for each month. Then "delete the orders of March" is one quick step: throw the piece away.

## The official words
| They say | It means |
| **Hash, range partitioning** | By a mixed number, or from A to F |
| **Resharding, rebalancing** | Cutting anew and moving rows |
| **Scatter gather (cross shard query)** | Ask all parts and put the answers together |

!! I cut only when one machine cannot hold the data or take the writes. Before that: indexes, a bigger machine, a cache, followers.
!! The shard key needs many different values, even use, and it should be in most questions.
!! Things that are read together get the same shard key, so that one question goes to one machine.

?? Your chat app is cut by user id. What is the problem?
The messages of one chat lie on several shards. Better cut by the chat id, so that a conversation is on one machine.
?? Why is the date a bad shard key?
All new rows go to the newest piece. One machine has all the work.
?? What is scatter and gather, and why is it slow?
All shards are asked, and the answers are put together. The slowest shard decides.
?? What is a hot key, and what helps?
One key with very many requests, such as a star. For reads a cache, for writes ten places instead of one.
?? Do pieces replace copies?
No. Pieces share the load, copies protect it. Without copies one dead machine means that a part of the data is gone.
