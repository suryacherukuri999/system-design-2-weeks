title: Day 5: today's plan
sum: One database is not enough. Copies against failure, pieces against size, a ring that finds the right machine, and the question what to do when two machines cannot hear each other.
words: plan day 5 timetable schedule warm up quick questions
---
Yesterday there was one database. Today it gets too small, and at three in the morning it dies. So we need **many** machines. That brings two new questions: which machine has my row, and do all machines tell the same story? These two questions are the heart of system design. If you understand today, the big designs of next week become easy.

::cells Where you are
row Week 1: 1:ok, 2:ok, 3:ok, 4:ok, 5:hot, 6, 7
row Week 2: 8, 9, 10, 11, 12, 13, 14
::

## What can go wrong with one machine
::stack Five troubles, and the lesson that helps
cols: The trouble | The lesson
{hot} It dies, and the company is closed | Replication: copies on other machines
{tcp} It is too full, or gets too many writes | Sharding: each machine has a part
{ip} A new machine comes, and nobody finds anything any more | Consistent hashing: the ring
{app} A hundred machines give out the same number | Unique ids
{eth} Two machines cannot hear each other | CAP, then quorum and leaders
::

## The three hours of today
::plan Today's timetable
read | day-5 | This plan and questions about days 1 to 4 | 10 | first
read | replication | Replication: the same data on several machines | 16 | first
read | sharding | Sharding: the data cut over many machines | 15 | first
break | | Stand up, drink some water | 5
read | hash-ring | Consistent hashing: a ring that finds the machine | 14 | first
read | unique-ids | Unique ids: numbers that nobody else has | 14
break | | A short walk through the flat | 5
read | cap | CAP: when two machines cannot hear each other | 13 | first
read | quorum | Quorum and leaders: how machines agree | 15 | first
break | | Eat something small | 5
do | try-kv-store | Your turn: design a store on many machines | 30 | first
read | solve-kv-store | Solution: the key-value store | 18 | first
say | review-5 | Day 5 out loud | 20
::

This is the hardest day of the first week. Do not hurry. If a page feels heavy, look at its pictures a second time and read the sentences under them aloud.

## After today you can
- say what happens in the minute after the leader of a database dies,
- cut a table into pieces, and choose the right column for it,
- draw the ring and explain why adding a machine moves only little,
- choose between "correct" and "reachable" for each part of an app,
- explain the rule W + R > N with one picture,
- design a store on many machines, one of the classic hard questions.

## Where we are in the big picture
::flow Today: the same box, but now it is many machines
User:c@0,1 | DNS:s@1,0 | Load balancer:lb@1,1 | CDN:cache@1,2
App servers:s@2,1 | Cache:cache@2,0 | Queue:q@2,2
Database:hl@3,0 | File storage:st@3,1 | Workers:w@3,2
User > DNS
User > Load balancer
User > CDN
Load balancer > App servers
App servers > Cache
App servers => Database
App servers > File storage
App servers > Queue
Queue > Workers
::

## Warm up: one machine is on fire
Look at this picture from day 1. The red box has just died. What do the users notice, and what must happen now? Say it aloud before you read on.

::flow The leader is gone
App servers:s@0,1
Leader:bad@1,0 | Follower 1:db@1,1 | Follower 2:db@1,2
App servers => Leader: writes
App servers > Follower 1: reads
App servers > Follower 2: reads
::

Reading goes on, because the followers have the data. Writing stops, until one of the followers becomes the new leader. How that works, and what can be lost, is the first lesson of today.

!! Copies help against failure and with reading. Pieces help with size and with writing.
!! With many machines I always ask: which one has my row, and may the answer be a little old?
!! Big systems do both: they cut the data into pieces, and keep three copies of each piece.

?? What does ACID mean? One short sentence for each letter.
Atomic: all or nothing. Consistent: the rules of the tables hold. Isolated: people do not disturb each other. Durable: saved is saved.
?? Why does an index make writing slower?
Each new row must also be put into every index, at the right place.
?? What is the write-ahead log?
A diary. Each change is written there first. After a crash the database repeats what has a COMMIT.
?? Two people want the last ticket. Name one safe way.
One UPDATE with a condition ("and stock is more than 0"). Or a lock, or a version number.
?? Which kind of database for endless writes, always asked by one key?
A wide-column store, which works with an LSM tree inside.
?? How long is a round trip from the USA to India, and how long one inside a data centre?
About 230 ms and about 0.5 ms.
?? What is a cursor good for?
Loading a long list page by page: quick on late pages too, and nothing appears twice.
