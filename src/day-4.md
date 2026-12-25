title: Day 4: today's plan
sum: Where the facts live. Tables and their links, the index that finds one row in millions, transactions, two people at the same moment, and the question "SQL or NoSQL?"
words: plan day 4 timetable schedule warm up quick questions
---
App servers may die, caches may forget. The **database** must not. It is the one part that keeps the truth, and it is the part they ask about most. So it gets two days. Today: one database, and how it works inside. Tomorrow: many of them.

::cells Where you are
row Week 1: 1:ok, 2:ok, 3:ok, 4:hot, 5, 6, 7
row Week 2: 8, 9, 10, 11, 12, 13, 14
::

## What a database does for you
::stack Five promises, and the lesson behind each
cols: The promise | The lesson
{tcp} Facts lie in order, each one only once | Tables and keys, the data model of a real app
{ip} One row out of a billion is found in milliseconds | Indexes
{plain} Writing is quick, reports too, if you choose the right kind | B-tree and LSM tree
{app} All or nothing, and saved is saved | Transactions
{eth} A thousand people at once do not disturb each other | Locks and isolation
::

## The three hours of today
::plan Today's timetable
read | day-4 | This plan and questions about days 1 to 3 | 10 | first
read | tables | Tables, keys and joins | 13
read | data-model | The data model of a photo app | 13 | first
read | indexes | Indexes: one row out of a billion | 14 | first
break | | Stand up, drink some water | 5
read | on-disk | B-tree and LSM tree: how the data lies on the disk | 13
read | transactions | Transactions: all or nothing | 12 | first
read | isolation | Locks and isolation: two people at the same moment | 11
break | | A short walk through the flat | 5
read | sql-or-nosql | SQL or NoSQL? | 13 | first
do | try-short-links | Your turn: design a service for short links | 35 | first
break | | Stand up again | 5
read | solve-short-links | Solution: short links | 18 | first
say | review-4 | Day 4 out loud | 21
::

## After today you can
- draw the tables of an app like Instagram in four minutes,
- explain why an index makes reading quick and writing slower,
- say what the four letters ACID promise,
- sell the last ticket only once, in three different ways,
- answer "SQL or NoSQL?" with a reason and not with a fashion,
- design a service for short links, one of the most asked questions of all.

## Where we are in the big picture
::flow Today: one box, from the inside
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

## Warm up: what is wrong here?
Each line has one mistake. Find it, then open the first question below.

::note Five lines from a bad design
GET /deleteUser?id=5 || ?
200 OK {"error": "no such recipe"} || ?
"Every phone asks every second if there is something new" || ?
"If the payment fails, the phone sends it again with a new key" || ?
"The rate limiter is down, so we answer 500 to everybody" || ?
::

!! The database keeps the truth. Everything else, such as caches and counters, can be built again from it.
!! I first write down the questions of the app, then I design tables and indexes for them.
!! SQL is my normal choice. I leave it when I can name the reason.

?? What was wrong in the five lines?
A verb in the address, and GET must not delete. An error with code 200. Polling every second is waste, better SSE. A new key for the same wish lets the payment happen twice. The limiter must not stop the API: let the requests through.
?? Coins in a bucket: which two numbers do you choose?
The size of the bucket and the coins per second.
?? Offset or cursor for an endless news feed, and why?
Cursor. It stays quick on late pages and does not show rows twice when new ones arrive.
?? How many round trips does a new HTTPS line need before the first question can be sent?
Two: one for TCP, one for TLS 1.3.
?? What is the difference between 401 and 403?
401: I do not know you. 403: I know you, but you may not.
?? How many rows of 1 KB fit into 1 TB?
1 billion.
?? SQL database: about how many writes per second on one machine?
About 5,000.
