title: Day 10: today's plan
sum: "What is near me?" Boxes on a map, first for restaurants that stand still, then for a million taxis that do not. At the end you design Uber.
words: plan day 10 timetable schedule warm up quick questions
---
Today everything has a place on the map. The question "what is near me?" is hidden in many interviews: taxis, food, hotels, scooters, games. It has one trick, and after the first hour you will know it.

::cells Where you are
row Week 1: 1:ok, 2:ok, 3:ok, 4:ok, 5:ok, 6:ok, 7:ok
row Week 2: 8:ok, 9:ok, 10:hot, 11, 12, 13, 14
::

::stack Six questions, six lessons
cols: The question | The lesson
{ip} Why can a normal index not find "near me"? | Near me
{tcp} How does a place become a short word? | Geohash
{app} 50,000 shops in one box. What now? | Quadtree
{good} How do I build a search for restaurants? | Design "restaurants near me"
{hot} 250,000 positions per second. Where to? | Things that move
{eth} Two people want the same car. Who gets it? | One ride, one driver
::

## The three hours of today
::plan Today's timetable
read | day-10 | This plan and questions about days 1 to 9 | 10 | first
read | near-me | Near me: why a map needs boxes | 12 | first
read | geohash | Geohash: a place becomes a word | 14 | first
read | quadtree | Quadtree: small boxes where it is crowded | 13
break | | Stand up, drink some water | 5
read | design-nearby | Restaurants near me, designed together | 15
read | moving-drivers | Things that move: a million cars | 11 | first
read | matching | One ride, one driver | 12 | first
break | | A short walk through the flat | 5
do | try-uber | Your turn: design Uber | 35 | first
read | solve-uber | Solution: Uber | 16 | first
break | | Eat something small | 5
say | review-10 | Day 10 out loud | 20
::

## After today you can
- explain why "near me" needs boxes with names, and draw a geohash,
- say when you take a quadtree, and that it fits into memory,
- design a search for restaurants, with a clever key for the cache,
- keep a million moving cars in memory,
- give one ride to exactly one driver, and design Uber in 30 minutes.

## Where we are in the big picture
::flow Today: positions in the cache, rides in the database
User:c@0,1 | DNS:s@1,0 | Load balancer:lb@1,1 | CDN:cache@1,2
App servers:s@2,1 | Cache:hl@2,0 | Queue:q@2,2
Database:hl@3,0 | File storage:st@3,1 | Workers:w@3,2
User > DNS
User > Load balancer
User > CDN
Load balancer > App servers
App servers => Cache
App servers => Database
App servers > File storage
App servers > Queue
Queue > Workers
::

## Warm up: may it get lost?
Uber is all about this question. Try it with things that you know already. The answers are in the first question below.

::stack Five kinds of data
cols: The data | May it get lost?
{plain} An order that is paid | ?
{plain} The green dot "online" | ?
{plain} A message in a chat | ?
{plain} A photo in the cache | ?
{plain} The number of views of a film | ?
::

!! The same beginning of the word means the same box. So a normal index can find what is near.
!! First I ask if the things stand still or move.
!! What may be lost lives in memory. What must be right lives in SQL.

?? The five kinds of data: what may get lost?
The order: never. The green dot: yes. The message: never. The photo in the cache: yes, the original lies in the file storage. The views: a few may be missing in the number that everybody sees.
?? Who chooses the quality of a film, piece by piece?
The player. It measures how quickly the last piece came.
?? One sentence changes in a file of 1 GB. What is sent?
One block of 4 MB and the new list of names.
?? Why does a chat store its messages by chat and month?
So that one chat lies on one machine and no group grows for ever.
?? How do you stop two people from buying the last lamp?
Change it only if it is still there, and look how many rows were changed. The database decides.
?? What does an index do, and what does it cost?
It is a sorted list that finds rows quickly. Each write must change it too.
?? What is a circuit breaker?
After many failures it stops calling the broken service for a while, and tries again carefully.
