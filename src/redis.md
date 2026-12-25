title: Redis, the quick shelf
sum: A dictionary in memory that can sort, count and lock. What it does besides caching, what survives a power cut, and how it grows.
words: redis memcached sorted set leaderboard incr atomic pipeline rdb aof persistence sentinel cluster slots data structures
---
You have met Redis nearly every day of this week. It is a large dictionary in memory: you give a key and get a value back, in less than a millisecond. One machine does about 100,000 of these per second. Nearly every large system has one, so ten minutes for it are well spent.

## Not only text
::stack Each kind of value is good at something
cols: Kind | Looks like | Used for
{good} **String** | "Anna", 42 | Cache, counters (`INCR`), locks
{tcp} **Hash** | name: Anna, city: Dallas | One user, one session
{eth} **List** | a, b, c in order | Simple queue, "last 10 searches"
{ip} **Set** | Anna, Ben (each only once) | Who liked it? Friends in common
{hot} **Sorted set** | Anna 95, Ben 80 | Leaderboards, "newest first", things to do later
::

### The star: the sorted set
Each entry has points, and Redis keeps them sorted all the time.

::cells A game with points
row Rank: 1, 2, 3, 4
row Player: Cara:ok, Anna:ok, Dev:cool, Ben:cool
row Points: 990, 950, 720, 610
::
::note Everything a leaderboard needs
ZADD game 610 ben || Ben has 610 points
ZINCRBY game 400 ben || 400 more, and Ben is sorted in again at once
ZREVRANGE game 0 9 || the 10 best
ZREVRANK game anna || which place has Anna?
::

Remember this for the interview question "design a leaderboard for a game with 10 million players". Each of these commands takes less than a millisecond. In SQL, "which place has Anna?" would have to count everybody above her.

## Why it is so quick, and so safe
Everything is in memory, and **one** thread does all commands, one after the other. So nobody can get in between: each command is an atomic step. That is why the counters of the rate limiter worked so well.

::seq Two servers count at the same time, nothing gets lost
App server 1 | Redis | App server 2
0>1: INCR visits
2>1: INCR visits
1: first one, then the other
1>0: 101
1>2: 102
::

> warn: One slow command stops everybody|There is only one line. A command that looks at 50 million keys takes seconds, and during that time nobody gets an answer. So no huge lists under one key, and no command that walks through everything.

### Ten commands, one trip
Most of the time goes for the way there and back. So send ten commands together:

::lanes Ten questions, 0.5 ms for the way
x: 0, 1 ms, 2 ms, 3 ms, 4 ms, 5 ms
lane One by one :: 0-5 10 trips:hot
lane Together :: 0-0.8 1 trip:ok
::

## And after a power cut?
Memory forgets everything. Redis can write to the disk in two ways:

::stack Two ways to write it down
cols: | Snapshot (RDB) | Log (AOF)
{plain} How | A picture of everything, every few minutes | Every change goes into a file
{plain} After a crash | The last minutes are missing | At most 1 second is missing
{plain} File | Small, loads quickly | Large, loads slowly
{good} Take it when | It is only a cache | You would miss the data
::

Still: things that must never be lost, such as orders and money, belong into a real database. Redis is the quick copy next to it.

## When the machine dies, or gets too small
A follower stands ready, as you learned yesterday. Three small watchers decide together when the leader is dead.

::flow Followers and watchers (Sentinel)
App servers:s@0,0 | Redis leader:hl@1,0 | Follower 1:cache@2,0
Three watchers:s@1,1 | Follower 2:cache@2,1
App servers > Redis leader
Redis leader > Follower 1
Redis leader > Follower 2
Three watchers ~> Redis leader: alive?
::

And for more data: many small boxes, as in the lesson about the [ring](hash-ring.html). Redis Cluster has 16,384 of them.

::cells Three machines share the slots
row Machine A: 0 to 5460:ok
row Machine B: 5461 to 10922:cool
row Machine C: 10923 to 16383:warm
::

## Redis or Memcached?
Memcached is the older, simpler sister: only text under a key, no sorted sets, nothing after a restart. It is a good plain cache. In a new system nearly everybody takes Redis (or Valkey, which began as a copy of it).

## The official words
| They say | It means |
| **Persistence (RDB, AOF)** | A photo from time to time, or a line for each change |
| **Single threaded** | One command after the other |
| **Sorted set (ZSET)** | A list that is always in order |
| **Redis Cluster, hash slot** | 16,384 boxes shared out over the machines |
| **Eviction policy** | What goes when the memory is full |
| **Pipelining** | Many commands sent together |

!! Redis runs one command after the other, so each command is atomic. That is perfect for counters, limits and locks.
!! For a leaderboard I take a sorted set: adding, the top ten and "my place" are all under a millisecond.
!! It is my quick copy. What must never get lost is in the real database.

?? Why does INCR never lose a count, also with a hundred app servers?
All commands run one after the other. Reading and writing are one step.
?? Which kind of value do you take for a leaderboard?
A sorted set.
?? What is lost after a crash: with snapshots, and with the log?
With snapshots the last minutes, with the log about one second.
?? Why must one Redis command never take a second?
There is only one line. Everybody else would wait for that second.
?? How does Redis Cluster know where a key lives?
From the name it calculates one of 16,384 small boxes (slots), and each box belongs to one machine.
