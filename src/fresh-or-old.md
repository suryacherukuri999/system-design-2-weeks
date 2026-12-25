title: Cache invalidation: getting rid of old copies
sum: The price has changed, but the cache still shows the old one. Lifetimes, deleting in the right order, versions in the name, and how old is old enough.
words: cache invalidation ttl stale delete update version key tag cdc purge freshness lifetime
---
A copy is quick, but a copy gets old. The price in the database is 25 now, and the cache still says 30. Making the old copy go away at the right time is called **cache invalidation**. It is one of the classic hard things in computing.

::flow The truth has moved on, the copies have not
Database, price 25:db@0,1 | Redis, 30:bad@1,0 | Server memory, 30:bad@1,1 | CDN, 30:bad@1,2 | Browser, 30:bad@2,2
Database, price 25 -- Redis, 30
Database, price 25 -- Server memory, 30
Database, price 25 -- CDN, 30
CDN, 30 -- Browser, 30
::

> ex: The menu in the window|The cook changes a price. The menu on the table is new, but the one in the window, the one at the hotel next door and the photo on your phone still show the old one. The more copies, the harder it gets.

## Way 1: every copy has a lifetime
You know the **TTL** from DNS. Each entry ends by itself, for example after 60 seconds. Nobody has to do anything. The only question is: how long?

::plot Hits for different lifetimes, two reads per second
x: lifetime in seconds
y: hits in percent
xt: 0, 10, 20, 30, 40, 50, 60
yt: 0, 25, 50, 75, 100
line : 0 0, 1 67, 2 80, 5 91, 10 95, 20 97.6, 30 98.4, 45 98.9, 60 99.2
mark 20 97.6 b: 5 seconds give 91%, 20 seconds give 98%
::

Look at the left side: even a **few seconds** catch most of the reads of a popular thing. This is a very useful sentence in an interview.

## Way 2: delete it when it changes
Whoever changes the database also deletes the copy. The next reader fetches the new value.

::seq First the database, then delete the copy
App server | Cache | Database
0>2: price 25
2+>0: saved
0>1: delete the price
--- the next reader
0>1: price?
1>0: nothing here
0>2: price?
2+>0: 25 || fresh, and back into the cache
::

Two details matter here.

### Delete it, do not write the new value
::seq Two writers, and the older price stays
App server 1 | App server 2 | Cache | Database
0>3: price 25
1>3: price 20 || the last one, 20 is right
1>2: price 20
0=>2: price 25 || was slower on the way
2!: 25 stays, but 20 is right
::

With two **deletes** the order does not matter. Gone is gone.

### The database first, then the cache
::seq The wrong order: cache first
Writer | Reader | Cache | Database
0>2: delete the price
1>2: price?
2>1: nothing here
1>3: price?
3>1: 30 || still the old one
1=>2: keep 30
0>3: price 25
2!: 30 stays in the cache
::

If the database is changed first, a reader in between sees the old price for some milliseconds more, and then the copy is deleted. That does no harm.

> tip: Always both|Delete on change **and** a lifetime. If one delete gets lost in the network, the lifetime repairs it.

## The price is in more than one place
Product 7 changes. Which entries contain it?

::flow One change, many entries
Product 7:hl@0,1
"product 7":cache@1,0 | "lamps, page 1":cache@1,1 | "offers today":cache@1,2 | "search: lamp":cache@1,3
Product 7 > "product 7": easy
Product 7 > "lamps, page 1"
Product 7 > "offers today"
Product 7 ~> "search: lamp": who thinks of this?
::

Three ways out:
- **Store only numbers in lists.** The list holds "7, 12, 15", and each product has its own entry. Then only one entry must go.
- **Give lists a short life,** such as 30 seconds, and delete only the product itself.
- **Put a version into the name.** You do not delete 10,000 entries. You change the name:

::cells The number in the name goes up. Nobody asks for the old names any more
row Version 41: lamps:v41:page1:dim, lamps:v41:page2:dim, lamps:v41:page3:dim
row Version 42: lamps:v42:page1:new, lamps:v42:page2:new, lamps:v42:page3:new
note: the old ones are never read again and leave by themselves
::

The same trick works for files in the browser: `app.7f3a.js` never changes. A new version gets a new name.

## Who tells all the others?
In a large system the service that changes a price does not know who keeps copies. But you know somebody who sees every change: the **log** of the database. Others can read it too.

::flow The log of the database tells everybody
Database:db@0,1 | Its log:q@1,1
Redis:cache@2,0 | App servers:cache@2,1 | CDN:hl@2,2
Database > Its log
Its log > Redis: delete
Its log > App servers: delete
Its log > CDN: delete
::

This is called **change data capture** (CDC). Then no change is forgotten.

## How old may it be?
Not everything old is a mistake. Ask the business, not the computer.

::stack How bad is an old value?
cols: | Example | Way
{hot} Must be right | Password, blocked account, balance before paying | Do not cache, ask the database
{eth} Some seconds | Stock, price, permissions | Delete on change + short life
{ip} Some minutes | Product text, profile | Delete on change or just a lifetime
{good} Hours | Country list, old articles | A long lifetime
::

And one place you can never reach: the **browser** of the user. So give it a short life, or a new file name.

## The official words
| They say | It means |
| **Stale data** | A copy that is older than the truth |
| **Invalidation (purge)** | Telling a copy that it is no longer good |
| **Event driven invalidation** | A message about each change |
| **Versioned key** | A new version gets a new name |
| **Eventual consistency** | Right a little later |

!! On a change I write to the database first, and only after that I delete the copy. Plus a lifetime, in case a delete gets lost.
!! Even a lifetime of a few seconds catches most reads of a popular entry.
!! For whole groups I put a version into the key, because nobody can delete 10,000 entries at once.

?? Why delete a copy instead of writing the new value?
Two writers can arrive in the wrong order and leave the older value. With deleting, the order does not matter.
?? Why must the database be changed before the copy is deleted?
Otherwise a reader can fetch the old value in between and put it back into the cache.
?? How do you make 10,000 entries invalid with one small step?
Put a version number into their names and count it up.
?? You changed a picture, but some users see the old one for a week. Why?
It is in their browsers, and you cannot reach them. Give the file a new name.
?? What is the lifetime good for if you delete on every change?
It is the safety net for a lost delete.
