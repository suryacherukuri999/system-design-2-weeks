title: Day 7: today's plan
sum: Work that can wait goes into a queue. Then the art of failing well. At the end your first full mock interview, and a test over the whole first week.
words: plan day 7 timetable schedule warm up quick questions week 1
---
The last building block: **queues**. With them you do now only what the user needs now, and the rest a moment later. Then you learn what a good system does when a part of it does not answer. After today you know every box of the big picture. Tomorrow the real design questions begin.

::cells Where you are
row Week 1: 1:ok, 2:ok, 3:ok, 4:ok, 5:ok, 6:ok, 7:hot
row Week 2: 8, 9, 10, 11, 12, 13, 14
::

## The questions of today
::stack Six questions, six lessons
cols: The question | The lesson
{ip} Why must Anna wait until the email is sent? | Queues
{tcp} Can five programs read the same message? | Kafka
{app} The message came twice. Is the lamp sold twice? | Exactly once, and the outbox
{hot} The other service is silent. What do I do? | Retries and circuit breakers
{eth} All clicks of yesterday, or the clicks of this minute? | Batch and stream
{good} One large program, or twenty small ones? | Microservices, or one program?
::

## The three hours of today
::plan Today's timetable
read | day-7 | This plan and questions about days 1 to 6 | 10 | first
read | queues | Queues: work that can wait | 12 | first
read | kafka | Kafka: a log that everybody can read | 12
break | | Stand up, drink some water | 5
read | exactly-once | Exactly once, and the outbox | 12 | first
read | retries-breakers | Retries and circuit breakers: when a call fails | 14 | first
read | batch-stream | Batch and stream | 11
read | services | Microservices, or one program? | 12
break | | A short walk through the flat | 5
do | try-notifications | Your turn: design a notification service | 35 | first
read | solve-notifications | Solution: the notification service | 16 | first
break | | Eat something small | 5
read | mock-week-1 | A full mock interview | 18 | first
say | review-7 | Week 1 out loud, the big test | 26
::

## After today you can
- say what belongs into a queue and what does not,
- explain Kafka with one picture: a log, bookmarks, partitions,
- make a worker that does no harm when the same message comes twice,
- choose a timeout, a retry and a circuit breaker for a call to another service,
- design a notification service,
- follow a whole interview from the first question to the last sentence.

## Where we are in the big picture
::flow Today: the last two boxes
User:c@0,1 | DNS:s@1,0 | Load balancer:lb@1,1 | CDN:cache@1,2
App servers:s@2,1 | Cache:cache@2,0 | Queue:hl@2,2
Database:db@3,0 | File storage:st@3,1 | Workers:hl@3,2
User > DNS
User > Load balancer
User > CDN
Load balancer > App servers
App servers > Cache
App servers > Database
App servers > File storage
App servers => Queue
Queue => Workers
::

## Warm up: which box helps?
Eight boxes, five troubles. Say one box for each, and one sentence why. The answers are in the first question below.

::stack Five troubles of a photo app
cols: The trouble | Which box?
{plain} People in India wait long for the photos | ?
{plain} The start page asks the database 20,000 times per second | ?
{plain} One app server is on fire, and people see errors | ?
{plain} The database is full of pictures | ?
{plain} "Posted" appears only after 300 lists are filled | ?
::

!! While the user waits, I do only what must be done now. The rest goes into a queue.
!! Everything that comes over a network can come twice. So my workers must not mind.
!! A part that is down must not pull down its neighbours: timeouts, few retries, circuit breakers.

?? Which boxes help the photo app?
CDN for India. Cache for the start page. Load balancer, it stops sending people to the dead one. File storage for the pictures. Queue and workers for the lists.
?? Push or pull: how do normal people post, and how do stars?
Normal people push into the lists of their followers. Stars are pulled when somebody opens the page.
?? A price changes. In which order: cache and database?
First the database, then delete the copy in the cache.
?? What is a stampede, and what helps?
A popular entry ends, and a thousand requests fetch it at once. Only one may fetch, the others wait or get the old value.
?? How does a photo get from the phone into the storage?
Directly, with a signed link. The app server only gives permission.
?? What does the leader send to its followers?
Its log, line by line, in the same order.
?? The dice for short links: what decides if a code is already taken?
The primary key in the database. Write at once, and throw again if it is refused.
