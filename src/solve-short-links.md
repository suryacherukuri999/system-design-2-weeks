title: Solution: short links
sum: The full answer in six steps: numbers, two calls, the seven signs in three ways, a cache for the famous links, 301 or 302, and counting clicks without slowing down.
words: url shortener solution tinyurl bitly design base62 random code counter collision 301 302 redirect clicks analytics answer
---
## 1. Ask (4 minutes)
"Two functions: make a short link, and open it. Then counting clicks, roughly. Own words, if there is time. I leave out accounts and payment. Fine?"

::stack What we agreed on
cols: What it must do | How well
{plain} Make a short link, or an own word | 10 million new ones a day, kept for five years
{plain} Open it | 100 times more often, under 100 ms, and always there
{plain} Count the clicks | May be some minutes old
::

"The opening is what people see. If making new links is down for a minute, that is sad. If opening is down, millions of links on the internet are dead."

## 2. Rough numbers (4 minutes)
::steps Four small sums
New links | 10 million a day | 100 per second
Opened | 100 times more | 10,000 per second, 30,000 at the peak
Rows after five years | 10 million × 365 × 5 | about 18 billion
Space | 18 billion × 500 bytes | about 9 TB
::

"Writing is easy for one database. Reading needs a cache. And 9 TB just fits on one machine, but I will want to cut it some day. So I choose a design that is easy to cut."

## 3. API and data (4 minutes)
::note Two calls
POST /links { "url": "https://shop...", "word": "sale" } || 201 and the short link. 409 if the own word is taken
GET /aZ3k9Qx || 302, go to the long address. 404 if there is no such link
::

::tables One table is enough
[links] code (key), long address, user, valid until
aZ3k9Qx, https://shop.example.com/a/very/..., 7, 2031-12-24 !hot
sale, https://shop.example.com/winter, 7, 2027-01-31
::

"I always ask by the code and never anything else. No joins. So a key-value store fits very well, and so does a SQL table with the code as its key."

## 4. The drawing (8 minutes)
::flow The complete picture
User:c@0,1 | Load balancer:lb@1,1 | App servers:hl@2,1
Cache:cache@3,0 | Links:db@3,1 | Queue:q@2,2 | Workers:w@3,2 | Clicks:db@3,3
User > Load balancer
Load balancer > App servers
App servers +> Cache: 1. first
App servers > Links: 2. if missing
App servers ~> Queue: 3. clicked
Queue ~> Workers
Workers ~> Clicks: once a minute
::

"I walk with one click through it. The app server looks into the cache. Usually the link is there, and the answer is on its way after a few milliseconds. If not, it reads the database and puts the link into the cache. Then it drops a note about the click into the queue and does not wait for it."

## 5. Go deep (10 minutes)
### How do I make the seven signs?
::stack Three ways
cols: Way | How | Good | Bad
{good} **Dice** | 7 random signs, write them, throw again if taken | Simple, nobody can guess the next one | Sometimes a second try
{tcp} **Counter** | Number 1, 2, 3 ..., written with 62 signs (this is called **base62**) | Never taken twice, short | One counter for all servers. Everybody can guess the neighbours
{warm} **Fingerprint** | Hash of the long address, the first 7 signs | The same address gives the same code | Two addresses can have the same 7 signs, so you must check anyway
::

"I take the dice. How often is a code already taken? (The official word for this is a **collision**.)"

::steps Is there enough room?
All codes | 62 to the power of 7 | 3.5 trillion
Used after five years | 18 billion | 0.5% of them
A code is taken | 1 of 200 tries | then throw again
::

"And I do not look first. I write at once, and the code is the primary key. The database lets each code in only once, also when two servers throw the same at the same moment."

::seq Write first, the database decides
App server | Links
0: dice say aZ3k9Qx
0>1: new row aZ3k9Qx
1=>0: no, exists already
0: dice say Tq81LmB
0>1: new row Tq81LmB
1+>0: saved
::

"The own word works the same way. If it is taken, the user gets 409."

> note: If they prefer the counter|One counter for all servers would be asked at each new link and is a single point of failure. So each app server fetches a **range**: "I take 1,000 to 1,999". It then needs no question for the next 1,000 links. If the server dies, some numbers are never used. That does not hurt.

### 30,000 per second at the peak
"Few links are famous, most are asleep. If I keep the 10 million most used ones in memory, that is 10 million × 500 bytes = **5 GB**. This fits into one Redis, and I take two for safety. A link never changes, so an old copy is no problem. That makes caching easy here."

::bars Who answers the 30,000 per second?
Cache, 95% | 28,500 per second | 28500 | good
Database, 5% | 1,500 per second | 1500
::

### 301 or 302?
Both codes send the browser on to another address. This is called a **redirect**.

::stack One digit, a big difference
cols: | 301, moved for good | 302, moved for now
{plain} The browser | remembers it and never asks again | asks again each time
{plain} Load on me | less | more
{plain} Clicks counted | only the first one | every one
{good} I take it | if I do not count | here, because we want to count
::

### Counting without waiting
"A note into the queue costs less than a millisecond. The workers add up the notes and write once a minute: link aZ3k9Qx, plus 312. Most clicks go to the same famous links, so 10,000 clicks per second become a few hundred writes per second. If a worker dies, the numbers are late, but no link is slow."

### When one database is not enough
"All questions name the code. So I cut the table by the code: a sum over the code says which shard it is. Every question goes to exactly one shard. This is the easy kind of cutting." (Tomorrow you learn how it works.)

## 6. Finish (2 minutes)
1. "The weakest point is the database. It has a follower that takes over. While it changes, the cache still opens most of the links."
2. "I watch: how often the cache has the link, p99 of the opening, and how many links are made per user."
3. "People will use it for bad pages. So there is a [rate limit](rate-limits.html) per user, and each new address is checked against a list of known bad ones."

## Compare with your sheet
::stack One point for each line
cols: Did you have it? | Why it matters
{good} Reading is 100 times more than writing | You found the heart of the load
{good} A way to make the code, and "what if it is taken?" | Many forget the second half
{good} The unique rule of the database | Safe with many servers
{good} Cache, with a number for its size | A reason, not a habit
{good} Clicks over a queue | Quick for the user, right after a minute
::

## The official words
| They say | It means |
| **301, 302 redirect** | For ever, or for now |
| **Cache aside** | Look in the cache first, then in the database |
| **Custom alias, expiry** | A name of your own, and a last day |

!! I throw 7 random signs, write them at once, and the primary key makes sure that a code exists only once.
!! A link never changes, so caching is easy: 5 GB hold the 10 million most used links.
!! I answer 302 and not 301, because we want to count each click.

?? Why seven signs, and not six?
62 to the power of 6 is 57 billion. With 18 billion links a third would be used, and codes would be easy to find by trying. Seven signs give 3.5 trillion.
?? Two servers throw the same code at the same moment. What happens?
Both try to write it. The primary key lets only one in. The other one throws again.
?? Why not a simple counter in the database?
It works, but everybody can guess the next links, and all servers need the same counter. Ranges help with the second problem.
?? Why is the click not written directly into the database?
10,000 writes per second, and the user would have to wait for them. A queue takes the note, and workers add them up.
?? Which rows are in the cache?
The ones that are opened most. About 10 million links, 5 GB, answer nearly everything.
