title: Numbers to know by heart
sum: Four small groups of numbers. With them you can say in ten seconds whether something is a lot or a little.
words: latency numbers powers of two ten seconds in a day 86400 kb mb gb tb pb capacity of one server size of photo video
---
You do not need a calculator in this interview, and nobody checks the third digit. You need a feeling: is it 100, 10,000 or 1 million? These numbers give you that feeling. Learn them like a phone number.

## 1. Time
::stack Small helpers that make every sum easy
cols: Helper | Value | Use it as
{good} **Seconds in a day** | 86,400 | 100,000
{tcp} **1 million per day** | 11.6 per second | about 10 per second
{ip} **Peak** | 2 to 5 times the average | times 3
::

So **1 million requests a day are about 10 per second.** This is the most useful line of the whole day. From it you get the others:

::stack From "a day" to "a second"
cols: Per day | Per second | Feels like
{plain} 1 million | 10 | One small server
{good} 100 million | 1,000 | One or two good servers
{warm} 1 billion | 10,000 | A cache and several servers
{hot} 10 billion | 100,000 | Many machines for everything
::

> tip: The peak|People do not come evenly. In the evening it is several times the average. So after the average always say: "times 3 for the peak".

## 2. Size
Each step is a thousand times more. Only move three zeros at a time.

::cells Each step is 1,000 times more
row Number: thousand:cool, million:ok, billion:warm, trillion:hot, quadrillion:new
row Zeros: 3:cool, 6:ok, 9:warm, 12:hot, 15:new
row Bytes: KB:cool, MB:ok, GB:warm, TB:hot, PB:new
::

So **1 million things of 1 KB are 1 GB**, and **1 billion things of 1 KB are 1 TB**.

::bars How large is one of them?
scale: log
A number in a table | 8 bytes | 8 | good
A chat message, a row | 100 bytes to 1 KB | 500 | good
A web page, only the text | 100 KB | 100000
A photo, made small for the screen | 200 KB | 200000
A photo from a phone | 3 to 5 MB | 4000000 | warm
One minute of HD video | 50 MB | 50000000 | hot
::

## 3. How long things take
::bars Each step of this scale is ten times more
scale: log
Read from memory | 100 ns | 100 | good
Read from a fast disk (SSD) | 0.1 ms | 100000 | good
There and back inside a data centre | 0.5 ms | 500000
Read from an old spinning disk | 10 ms | 10000000 | warm
There and back across the USA | 60 ms | 60000000 | hot
There and back, USA to India | 230 ms | 230000000 | hot
::

(1 second = 1,000 ms = 1,000,000,000 ns.) It is easier to feel when we make everything slower:

::steps If reading from memory took one second ...
Reading from the fast disk | would take 17 minutes
There and back inside the data centre | would take 1 hour and 23 minutes
There and back across the USA | would take a week
There and back to India | would take 27 days
::

Two lessons from this picture. **Memory is about 1,000 times quicker than a disk**, so caches are worth it. And **distance is the slowest thing of all**, so copies near the user are worth it.

> ex: Your feeling as a user|Under 100 ms feels like "at once". One second feels slow, but you wait. After three seconds many people leave.

## 4. What one machine can do
Rough values, for a good machine and simple work:

::bars Per second, on one machine
scale: log
App server, with some logic | 1,000 to 5,000 requests | 3000
SQL database, writing | about 5,000 | 5000 | hot
SQL database, simple reading | 20,000 to 50,000 | 30000
Cache in memory (Redis) | 100,000 | 100000 | good
::

::stack And how much fits in
cols: What | About
{tcp} Memory of a large machine | 256 GB to 1 TB
{ip} Disk of a large machine | 10 to 50 TB
{eth} Network of a machine | 10 Gbit/s, which is about 1 GB per second
{app} Open connections on one chat server | 100,000 and more
::

> warn: Bits and bytes|Networks are counted in **bits**, files in **bytes**. One byte is 8 bits. So a line with 10 Gbit/s carries 1.25 GB per second at the very best.

## Say them once, now
Cover the right side with your hand and say the numbers aloud.

| Question | Answer |
|---|---|
| Seconds in a day, rounded | 100,000 |
| 1 million a day, per second | 10 |
| Average to peak | times 3 |
| 1 billion things of 1 KB | 1 TB |
| Memory against a fast disk | 1,000 times quicker |
| Inside a data centre, there and back | 0.5 ms |
| To another continent, there and back | 100 to 250 ms |
| Writes per second on one SQL database | 5,000 |
| Reads per second on one Redis | 100,000 |

## The official words
| They say | It means |
| **Order of magnitude** | Ten times more or less |
| **Capacity planning** | How many machines to buy |
| **Powers of two** | 2 to the 10 is about a thousand, 2 to the 20 about a million |

!! A day has about 100,000 seconds, so 1 million a day is about 10 per second.
!! Memory is about a thousand times quicker than a disk, and distance is the slowest thing of all.
!! One SQL database takes about 5,000 writes per second. Above that I think about shards.

?? 30 million requests a day. How many per second, and at the peak?
About 300 per second, at the peak about 1,000.
?? 200 million rows of 500 bytes. How much space?
200 million × 500 bytes = 100 GB. That fits on one machine.
?? Why is a cache in memory worth it?
Reading from memory is about 1,000 times quicker than from a disk, and one machine can answer 100,000 questions per second.
?? A user in India uses a server in the USA. What can you do about 230 ms?
Nothing about the distance itself. Bring copies nearer: a CDN for files, or a second data centre.
?? How many bytes per second fit through 10 Gbit/s?
About 1.25 GB, because one byte is 8 bits.
