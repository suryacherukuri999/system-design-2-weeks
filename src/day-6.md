title: Day 6: today's plan
sum: The two shelves next to the database: a small quick one (the cache) and a huge cheap one (file storage). And the most famous design of all, the news feed.
words: plan day 6 timetable schedule warm up quick questions
---
Yesterday was heavy. Today is friendlier. You learn to keep a copy close by, so that the database can sleep, and you learn where photos live. At the end you design the start page of an app like Instagram. If somebody asks you only one design question in your life, it may well be this one.

::cells Where you are
row Week 1: 1:ok, 2:ok, 3:ok, 4:ok, 5:ok, 6:hot, 7
row Week 2: 8, 9, 10, 11, 12, 13, 14
::

## The questions of today
::stack Six questions, six lessons
cols: The question | The lesson
{ip} Why ask the database a thousand times for the same thing? | Caching
{eth} The copy is old. Who tells it? | Cache invalidation
{hot} The cache is empty, and everybody runs to the database | Cache stampede and more
{app} What can Redis do besides keeping copies? | Redis
{tcp} Where do 100 million photos live? | Object storage
{good} One post, a million readers. When is the work done? | Fan-out
::

## The three hours of today
::plan Today's timetable
read | day-6 | This plan and questions about days 1 to 5 | 10 | first
read | caching | Caching: a copy close by | 15 | first
read | fresh-or-old | Cache invalidation: getting rid of old copies | 13 | first
break | | Stand up, drink some water | 5
read | cache-trouble | Cache stampede and more: when caches go wrong | 14 | first
read | redis | Redis, the quick shelf | 12
break | | A short walk through the flat | 5
read | files | Object storage: photos, videos and other files | 15 | first
read | fan-out | Fan-out: one post, a million readers | 13 | first
break | | Eat something small | 5
do | try-news-feed | Your turn: design a news feed | 35 | first
read | solve-news-feed | Solution: the news feed | 17 | first
say | review-6 | Day 6 out loud | 20
::

## After today you can
- put a cache in front of a database and say what it saves, with numbers,
- say who deletes an old copy, and in which order,
- name four accidents with caches and the cure for each,
- send a photo from the phone into the storage without touching your servers,
- explain why the start page of a big app is ready before you open it,
- design a news feed, with an answer for people who have 40 million followers.

## Where we are in the big picture
::flow Today: the two shelves
User:c@0,1 | DNS:s@1,0 | Load balancer:lb@1,1 | CDN:cache@1,2
App servers:s@2,1 | Cache:hl@2,0 | Queue:q@2,2
Database:db@3,0 | File storage:hl@3,1 | Workers:w@3,2
User > DNS
User > Load balancer
User > CDN
Load balancer > App servers
App servers => Cache
App servers > Database
App servers => File storage
App servers > Queue
Queue > Workers
::

## Warm up: which machine has it?
Five machines on the ring, three keys. Say for each key who has it, and who gets it if B dies. The answer is below.

::ring Walk clockwise
nodes: A@20, B@95, C@170, D@240, E@310
keys: k1@55>?, k2@200>?, k3@335>?
::

!! A cache is a copy that may be thrown away. The truth stays in the database.
!! Small facts go into the database, large files into the file storage, and the CDN brings the files to the people.
!! In a feed people read far more than they write. So I do the work when somebody writes.

?? The ring: who has k1, k2 and k3? And who gets what if B dies?
k1 belongs to B, k2 to D, k3 to A (over the top). If B dies, k1 goes to C. The others stay.
?? What does W + R > N mean?
The machines written and the machines read share at least one. So each read meets the newest value.
?? The line between two copies is broken. Likes: correct or open?
Open. An old number of likes hurts nobody.
?? Your shard key is the date. What goes wrong?
All new rows go to the newest shard. One machine has all the work.
?? What is lag?
A follower is behind the leader, by milliseconds or even seconds.
?? Which two kinds of ids are sorted by time and need no central office?
UUID version 7 and Snowflake.
?? What does a CDN do, in one sentence?
It keeps copies of files in many cities, near the users.
