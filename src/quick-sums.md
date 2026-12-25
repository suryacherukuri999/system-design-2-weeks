title: Quick sums: three worked examples
sum: From "100 million people" to requests per second, terabytes and machines. One way that always works, three examples, and what the result tells you.
words: back of the envelope estimation capacity qps storage bandwidth dau daily active users peak worked example photo app chat weather
---
"Design a photo app." For 1,000 friends or for 100 million strangers? The two designs have nothing in common. So after the questions you make a rough sum. Interviewers call it **capacity estimation**, or "back of the envelope", because the back of a letter has enough room for it. Three minutes, spoken aloud, round numbers.

## One way that always works
::flow From people to machines
Users per day:c@0,0 | Requests per day:s@1,0 | Requests per second:hl@2,0
Space per year:db@1,1 | Machines:ok@2,1
Users per day > Requests per day: times actions
Requests per day > Requests per second: / 100,000
Requests per day > Space per year: times size
Requests per second > Machines: peak
::

Two short forms that you will hear: **DAU** (daily active users) are the people who use the app on one day. **QPS** (queries per second) are the requests per second.

Say every step aloud, and write only the results into a corner of the board. The interviewer wants to see two things: that you find the right size, and that you **use** it afterwards.

## Example 1: a photo app
Given: 100 million people use it each day. Each looks at 50 photos. One in ten uploads one photo.

::steps How many photos are shown per second?
People per day | given | 100 million
Photos shown per day | 100 million × 50 | 5 billion
Per second | 5 billion / 100,000 | 50,000
At the peak | times 3 | 150,000
::

::steps How many uploads per second?
Uploads per day | 100 million / 10 | 10 million
Per second | 10 million / 100,000 | 100
At the peak | times 3 | 300
::

Reading is **500 times** more than writing. So this app is very read-heavy. This one number already tells you where the work is: showing photos.

::steps How many disks?
One photo, all sizes together | the large one and some small ones | 1 MB
Per day | 10 million × 1 MB | 10 TB
Per year | 10 TB × 365 | 3.65 PB
With copies against failures | times 1.5 to 3 | 5 to 11 PB
Facts about the photos | 10 million × 1 KB per day | 10 GB a day
::

The photos go into file storage, because no database wants 3 PB of pictures. The facts about them (who, when, which place) are small and fit into a normal database, later with some shards.

And the line? 50,000 photos a second, each 200 KB, are 10 GB per second. Times 8, that is **80 Gbit per second**. No single machine can send that.

::bars Who sends the photos, if the CDN has 95 of 100?
All together | 80 Gbit/s | 80
The CDN, near the users | 76 Gbit/s | 76 | good
Your own storage | 4 Gbit/s | 4 | good
::

**What follows:** a CDN is a must. A cache helps with the lists. The writes are small: no special database is needed for them.

## Example 2: a chat
Given: 50 million people a day, each sends 40 short messages. At the busiest moment 10 million are online.

::steps Messages, space, open lines
Messages per day | 50 million × 40 | 2 billion
Per second | 2 billion / 100,000 | 20,000
At the peak | times 3 | 60,000
Space per day | 2 billion × 100 bytes | 200 GB
Space per year | 200 GB × 365 | 73 TB
Chat servers | 10 million open lines / 100,000 for each server | 100
::

**What follows:** 60,000 writes a second are far more than one SQL database can take (about 5,000). So the messages must be cut into shards, or go into a database made for much writing. And 100 servers only to hold the open lines.

Compare the two apps. The same kind of sum, and the opposite design. The first app is read-heavy, the second one is **write-heavy**:

::cells Two apps, two problems
row Photo app: reading:hot, writing:dim, files:hot, open lines:dim
row Chat: reading:dim, writing:hot, files:dim, open lines:hot
note: Red is where the work is. You know it after three minutes, before you draw.
::

## Example 3: a weather app
Given: 20 million people open it 5 times a day. There are 40,000 places, and the forecast for one place is 5 KB. It changes once an hour.

::steps Many questions, tiny data
Requests per day | 20 million × 5 | 100 million
Per second | 100 million / 100,000 | 1,000
At the peak | times 3 | 3,000
All forecasts together | 40,000 × 5 KB | 200 MB
::

**What follows:** 200 MB is nothing. Every app server can hold **all** the forecasts in its own memory and load them fresh once an hour. No cache machine, no followers, no shards. A sum can also tell you that the design is **simple**. Say that aloud, it makes a very good impression.

## From the number to the design
::stack What to think of when you see the result
cols: You find | Think of
{good} Up to 1,000 requests a second | One database, two or three app servers. Keep it simple
{tcp} More than 10,000 reads a second | Cache, followers, CDN
{hot} More than 5,000 writes a second | Shards, or a database made for writing, and a queue in front
{eth} Hundreds of terabytes | File storage for files, shards for facts
{app} Millions of open lines | Servers that do nothing but hold them
::

> warn: Four usual mistakes|Bits and bytes mixed up (times 8). Forgot the peak. Forgot that everything is kept in two or three copies. And the most common one: calculated for ten minutes and then never used the numbers.

## Your turn: two minutes
A music app: 30 million people a day, each plays 20 songs, one song has 4 MB. How many songs start per second? How much is on the line? What follows? Take a pencil. The answer is under the first question below.

## The official words
| They say | It means |
| **Back of the envelope estimation** | A quick sum with round numbers |
| **QPS (RPS)** | Questions in one second |
| **Read to write ratio** | How many reads for one write |
| **Bandwidth** | How much can go through the line in a second |

!! I round boldly: 86,400 seconds, I take 100,000.
!! I compare reads and writes first. That tells me whether I need caches or shards.
!! After each sum I say what follows from it for the design.

?? The music app: 30 million people, 20 songs each, 4 MB per song. What do you get?
600 million songs a day, about 6,000 per second, 18,000 at the peak. 6,000 × 4 MB = 24 GB per second, which is 192 Gbit per second. So a CDN is a must.
?? Why do we multiply by 3?
People do not come evenly over the day. In the evening it is several times the average.
?? 200 writes and 80,000 reads per second. What does it say?
400 times more reads. A cache, followers and a CDN help. Shards are not needed for the writes.
?? 1 billion messages a day with 200 bytes each. How much space in a year?
200 GB a day, about 73 TB a year, and two or three times that with copies.
?? What do you do with the results?
Use them: "12,000 reads a second, so one database is not enough, so I put a cache in front."
