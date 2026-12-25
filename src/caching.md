title: Caching: a copy close by
sum: Keep what is asked often in a quick place. Where caches sit, how they are filled, how much they save, and what belongs into them.
words: cache caching cache aside read through write through write back write around hit miss hit rate ttl lru eviction local cache shared cache cache key
---
> ex: Desk and cellar|The papers you need all day lie on your desk. Everything else is in the cellar. If you had to walk to the cellar for every paper, you would get nothing done. A **cache** is the desk: small, close and quick. The database is the cellar: large, safe and slower.

::bars How long one look takes
scale: log
In the memory of the same program | 0.1 µs | 0.1 | good
In a shared cache (Redis) over the network | 0.5 ms | 500 | good
A simple database question | 5 ms | 5000
A heavy database question | 500 ms | 500000 | hot
::

## Hit and miss
If the answer is in the cache, it is a **hit**. If not, it is a **miss**, and somebody must go to the database.

::seq First a miss, then a hit
App server | Cache | Database
0>1: product 7?
1=>0: I do not have it (miss)
0>2: product 7?
2>0: lamp, 30 dollars
0>1: keep it for 10 minutes
--- The next request
0>1: product 7?
1+>0: lamp, 30 dollars (hit)
::

This is the normal way, and it has a name: **cache aside**. The app server looks into the cache. On a miss it asks the database and puts the answer into the cache for the next one.

## What it saves
The **hit rate** is the share of requests that the cache can answer. Look what it does for the database:

::bars 10,000 requests per second: how many still reach the database?
No cache | 10,000 | 10000 | hot
80% hits | 2,000 | 2000
95% hits | 500 | 500 | good
99% hits | 100 | 100 | good
::

From 95% to 99% sounds small. But the database has **five times** less to do.

And the size? In most systems a small part of the things gets most of the requests. As a first guess: 20% of the things get 80% of the requests. 100 million products of 1 KB are 100 GB. The most wanted 20% are 20 GB, and that fits into the memory of one machine.

## Where caches sit
There is one at nearly every step on the way from the user to the disk. The earlier the answer is found, the better.

::steps From the user to the disk
Browser | Pictures and styles the user already has | 0 ms
CDN | A copy in a city near the user | 10 ms
In the program | A small list in the memory of each server | 0.1 µs
Shared cache | Redis or Memcached, used by all servers | 0.5 ms
Inside the database | The pages used last | inside the question
::

Your own servers have two choices:

::stack Local or shared?
cols: | Memory of each app server | Shared (Redis)
{plain} Speed | Quickest of all | One short trip over the network
{plain} All servers see the same | No | Yes
{plain} After a restart | Empty | Still full
{plain} Size | Small, in every server again | Large, only once
{good} Good for | Things that rarely change: settings, countries | Nearly everything else
::

## The name of an entry
You find an entry by its **key**. The key must contain everything that changes the answer, and nothing else.

::stack Three names for the same page
cols: Key | What goes wrong
{hot} `products` | Too broad: English and German users get the same page
{hot} `products:anna:14.02.33` | Too narrow: nobody ever asks for it again
{good} `products:lamps:page1:en` | Right: all English readers share it
::

> warn: The most dangerous mistake|If an answer belongs to one person, the number of this person must be in the key. Otherwise Ben sees the orders of Anna.

## And when something changes?
Reading is easy. For writing there are several ways, and interviewers like to hear their names:

::stack Who writes where?
cols: Way | What happens | Good for
{good} **Cache aside** | Write into the database, delete the copy in the cache | Nearly everything
{tcp} **Write through** | Write into the cache and the database, both at once | Read right after writing
{eth} **Write back** (write behind) | Write only into the cache, the database gets it later | Many small writes, such as likes
{plain} **Write around** | Write only into the database, the cache learns it at the next miss | Things that are hardly ever read
::

::seq Write back: 250 likes become one write
App server | Cache | Database
0>1: plus 1 like
1+>0: done || in under a millisecond
0>1: plus 1 like
1+>0: done
wait 1: collects for one second
1=>2: plus 250 likes
::

The price of write back: if the cache dies, the last second is lost. For likes that is fine. For money never.

## When the cache is full
Memory is small, so something must leave. This is called **eviction**. The usual rule is **LRU** (least recently used): out goes what has not been used for the longest time. (The other one is **LFU**, least frequently used: out goes what is used least often.)

::cells LRU with room for four
row Start: D, C, B, A
row Ask for A: A:ok, D, C, B
row Ask for E: E:new, A, D, C, B:hot
brace 4: has to leave
::

## What belongs into a cache?
::stack Yes or no?
cols: | Good | Not good
{plain} How often read | Read 1,000 times, changed once | Changed as often as it is read
{plain} Who needs it | Many users, the same answer | A different answer for everybody
{plain} If it is old | Nobody minds a minute | Account balance before a payment
{plain} Cost | Slow to work out | Already quick
::

## The official words
| They say | It means |
| **Hit ratio** | Hits out of all questions |
| **Cache aside, read through** | The app fills the cache, or the cache does it itself |
| **TTL (time to live)** | How long a copy may be used |

!! I use cache aside: look into the cache, on a miss read the database and fill the cache with a lifetime.
!! The hit rate counts. From 95% to 99% means five times less work for the database.
!! I do not cache things where an old value hurts, such as a balance right before a payment.

?? What happens at a miss?
The app server asks the database, gives the answer, and puts it into the cache for the next one.
?? 20,000 reads per second, hit rate 90%. How many reach the database?
2,000 per second.
?? Write through or write back for a like counter?
Write back. Many likes become one write, and it is not terrible if a second is lost.
?? The cache has room for four: D, C, B, A (A was used longest ago). A is asked for, then E comes. Who leaves with LRU?
B. Asking for A made A fresh again.
?? Why does the language belong into the key of a page?
Otherwise the first reader decides: if a German page is stored, English readers get it too.
