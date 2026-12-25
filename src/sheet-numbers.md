title: Sheet 1: the numbers
sum: The numbers of two weeks on one page: seconds, sizes, what one machine can do, how long down, five sums, and the clock of the interview.
words: cheat sheet numbers to know sizes sums clock 45 minutes
---
Take a sheet of paper and write this page **by hand**, in your own order. Writing is slower than reading. That is exactly why it stays in your head.

## From a day to a second
A day has 86,400 seconds. Say 100,000.

::stack The most useful table of the course
cols: Per day | Per second | At the peak, times 3
{plain} 1 million | 10 | 30
{plain} 10 million | 100 | 300
{good} 100 million | 1,000 | 3,000
{warm} 1 billion | 10,000 | 30,000
{hot} 10 billion | 100,000 | 300,000
::

## How large
::cells Three zeros more with each step
row Many: thousand:cool, million:ok, billion:warm, trillion:hot
row Bytes: KB:cool, MB:ok, GB:warm, TB:hot
note: 1 million things of 1 KB are 1 GB. 1 billion things of 1 KB are 1 TB
::

::stack One of them has about
cols: What | Size
{plain} A number | 8 bytes
{plain} A message, a row | 100 bytes to 1 KB
{good} A photo on the screen | 200 KB
{warm} A photo from a phone | 3 to 5 MB
{hot} One minute of HD video | 50 MB
::

## How long
::bars There and back, or one read
scale: log
Memory | 100 ns | 100 | good
SSD | 0.1 ms | 100000 | good
Inside a data centre | 0.5 ms | 500000
Across the USA | 60 ms | 60000000 | warm
USA to India | 230 ms | 230000000 | hot
::

## What one machine can do
::stack Per second, roughly
cols: Machine | It can do
{plain} App server | 1,000 to 5,000 requests
{hot} SQL database, writing | 5,000
{plain} SQL database, simple reading | 20,000 to 50,000
{hot} One single row, changed again and again | about 1,000
{good} Redis | 100,000
{tcp} Chat server | holds 100,000 open lines
{ip} Network of a machine | 10 Gbit, so about 1 GB
::

## Which number tells you what?
::stack You hear the number, and you know the part
cols: You find | You take
{good} Up to 1,000 requests per second | One database, two or three app servers. Keep it simple
{tcp} More than 10,000 reads per second | A cache, followers, a CDN
{hot} More than 5,000 writes per second | A queue in front, shards, or a wide-column store
{eth} Hundreds of terabytes | File storage for files, only the facts in a database
{app} Millions of open lines | Servers that do nothing but hold lines
::

## How long may it be down?
::stack The nines
cols: Goal | In a month | In a year
{hot} 99% | 7 hours | 3.7 days
{plain} 99.9% | 43 minutes | 8.8 hours
{good} 99.99% | 4 minutes | 53 minutes
{good} 99.999% | half a minute | 5 minutes
::

## Five sums that always come
::steps Always the same five
Per second | people × actions per day / 100,000 | then × 3
Space | new things per day × size × 365 | then × copies
On the line | things per second × size | × 8 for bits
At the same time | per second × how many seconds each one takes | runs, lines, visitors
Machines | the peak / what one can do | × 2 for air
::

## The clock
::lanes 45 minutes (in the boxes: minutes)
x: 0, 5, 10, 15, 20, 25, 30, 35, 40, 45
lane 1. Ask :: 0-1 5:cool
lane 2. Rough numbers :: 1-1.6 3:cool
lane 3. API and data :: 1.6-2.4 4:cool
lane 4. The drawing :: 2.4-5 13:ok
lane 5. Go deep :: 5-8.4 17:hot
lane 6. Finish :: 8.4-9 3:cool
::

!! A day has 100,000 seconds, so a million a day are 10 per second, and 30 at the peak.
!! One SQL database takes about 5,000 writes per second. Below that I do not talk about shards.
!! A sum is only finished when I have said what follows from it.

?? 50 million people a day, each opens 6 pages. Per second, and at the peak?
300 million a day, 3,000 per second, 9,000 at the peak.
?? 5 million new photos a day, 200 KB each. How much space in a year?
1 TB a day, 365 TB a year, and more with copies. So file storage.
?? 400 tasks start per second, and each takes 5 seconds. How many run at the same time?
2,000.
?? 2,000 photos per second, 200 KB each. How much is that on the line?
400 MB per second, 3.2 Gbit per second.
?? How long may a system with 99.9% be down in a month?
About 43 minutes.
?? 30,000 reads per second at the peak, one app server does 3,000. How many servers?
Ten would be exactly full. Take 20, or put a cache in front.
