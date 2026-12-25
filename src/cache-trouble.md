title: Cache stampede and more: when caches go wrong
sum: The database is only built for the small rest. If the cache suddenly does not help, everything falls on it at once. Five accidents, and the cure for each.
words: cache stampede thundering herd penetration avalanche hot key jitter single flight stale while revalidate cold start warming negative caching
---
A cache makes a system quick, and the system gets used to it. With a hit rate of 95% the database only sees 5% of the requests. If the cache does not help for one minute, the database gets **twenty times** as much. This is how large services fall over.

::stack Five accidents
cols: What happens | Name in books | The cure in one line
{hot} One popular entry ends, and a thousand fetch it | Stampede | Only one may fetch
{app} Many entries end in the same second | Avalanche | Different lifetimes
{eth} People ask for things that do not exist | Penetration | Remember "not there" too
{tcp} One entry is too popular for one machine | Hot key | Several copies
{ip} The cache is empty after a restart | Cold start | Fill it before you open the door
::

## 1. Everybody runs at once
The start page is in the cache and is read 1,000 times per second. Its lifetime ends. Making it again takes one second. In this second 1,000 requests find nothing, and all of them ask the database. This is a **cache stampede**. Another name is **thundering herd**, like cattle that all begin to run at the same moment.

::flow A thousand times the same heavy question
1,000 requests:c@0,0 | Cache, empty:bad@1,0 | Database, overloaded:bad@2,0
1,000 requests > Cache, empty: start page?
Cache, empty => Database, overloaded: 1,000 times
::

**Cure one: only one may fetch.** The first one takes a lock, the others wait for its result.

::seq One fetches, the others wait a moment
Request 1 | Request 2 | Cache | Database
0>2: start page?
2=>0: nothing, you get the lock
1>2: start page?
wait 1: somebody is fetching it
0>3: start page
3>0: here it is
0>2: keep it
2+>1: here it is
::

**Cure two: give the old one,** and fetch a new one in the background. Then nobody waits at all.

::lanes The lifetime has a soft end and a hard end
x: 0, 1 min, 2 min, 3 min, 4 min, 5 min, 6 min
lane Entry :: 0-5 fresh:ok; 5-6 old, but still used:warm
lane Background :: 5-6 fetch a new one:cool
mark 5: soft end
mark 6: hard end
::

## 2. Everything ends together
At 9:00 you fill the cache with 100,000 products, each for exactly one hour. At 10:00 all of them end in the same second.

::plot Questions per second that reach the database
x: time
y: per second
xt: 0=9:00, 60=10:00, 120=11:00
yt: 0, 2000, 4000, 6000, 8000
line all end together [hot]: 0 300, 58 300, 60 8000, 64 7000, 68 300, 118 300, 120 8000
line lifetimes differ: 0 300, 20 450, 40 500, 60 550, 80 520, 100 500, 120 520
::

The cure is tiny: a slightly different lifetime for each entry, for example 60 minutes plus or minus 10. This random part is called **jitter**.

::lanes With jitter the ends are spread out
x: 9:00, 9:20, 9:40, 10:00, 10:20
lane Lamp :: 0-2.6 52 minutes:ok
lane Pen :: 0-3.4 68 minutes:ok
lane Book :: 0-3 60 minutes:ok
::

## 3. Asking for what is not there
Somebody asks for product 99999, which does not exist. It is not in the cache, and not in the database either. So nothing is stored, and the next request goes all the way again. Some people do this on purpose.

::seq The cache never helps
Attacker | Cache | Database
0>1: product 99999?
1=>2: I do not have it, do you?
2=>0: does not exist || nothing is stored
0>1: product 99999?
1=>2: I do not have it, do you?
::

The cure: store the answer "99999 does not exist" too, for one minute.

## 4. One entry is too popular
The final of the world cup. The key `score:final` is read a million times per second, and it lives on **one** machine. More machines do not help, because a key lives on only one of them.

::bars The score is read 1 million times per second: how much reaches the cache machine?
scale: log
Every request asks it | 1,000,000 | 1000000 | hot
200 app servers keep it for one second | 200 | 200 | good
::

The cure: each app server keeps this one value in its **own memory** for one second. The other cure: several copies with different names (`score:final:1` to `score:final:8`), so that they land on different machines.

## 5. The cache is empty, or gone
After a restart everything is a miss. It takes minutes until the cache is useful again.

::plot The hit rate climbs back slowly
x: minutes after the restart
y: hits in percent
xt: 0, 5, 10, 15, 20
yt: 0, 25, 50, 75, 95
line : 0 0, 1 20, 3 45, 5 62, 8 77, 12 88, 16 93, 20 95
::

So fill the most wanted entries **before** the first user comes. And if a cache machine dies: have a follower ready, and let only as many requests through to the database as it can take. The rest gets an old page or "please try again in a moment".

## For every cache you draw
::steps Five questions. Ask them yourself, before the interviewer does
Lifetime | How long? With some jitter in it
Change | Who deletes the entry?
Miss | What if 1,000 requests miss at the same moment?
Nothing found | Do I remember that too?
Cache dead | Does the database survive it?
::

## The official words
| They say | It means |
| **Single flight (request coalescing)** | One asks, the others wait for that answer |
| **Cache penetration, negative caching** | Questions for nothing, and remembering "there is nothing" |
| **Cache avalanche** | Very many copies run out together |
| **Stale while revalidate** | Give the old copy now, fetch the new one behind it |

!! Against a stampede: only one request fetches, the others wait or get the old value.
!! I add jitter to every lifetime, so that entries do not end together.
!! I always say what happens when the cache is gone: limit the requests, serve an old page, protect the database.

?? What is the difference between a stampede and an avalanche?
Stampede: one popular entry ends, and everybody fetches it. Avalanche: very many entries end together.
?? Hit rate 95%. The cache dies. How much more work does the database get?
20 times as much: 100% instead of 5%.
?? How do you protect against questions for things that do not exist?
Store "does not exist" for a short time.
?? Why do more cache machines not help with one hot key?
One key lives on one machine. Keep it in the memory of each app server for a second, or make copies with different names.
?? What is jitter?
A small random part in a time, so that many things do not happen at the same moment.
