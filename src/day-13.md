title: Day 13: today's plan
sum: The finger on each box, a second region, four numbers to watch, one minute about security, and two more famous designs. Tomorrow is the last day.
words: plan day 13 timetable schedule warm up quick questions
---
You can build systems now. Today you learn to keep them alive. These are the questions of the last ten minutes of an interview: "And if this one dies? And how would you notice? And if somebody attacks you?" Whoever has good answers here sounds experienced.

::cells Where you are
row Week 1: 1:ok, 2:ok, 3:ok, 4:ok, 5:ok, 6:ok, 7:ok
row Week 2: 8:ok, 9:ok, 10:ok, 11:ok, 12:ok, 13:hot, 14
::

::stack Six questions, six lessons
cols: The question | The lesson
{hot} "And if this box dies?" | Staying up
{tcp} Anna sits in India, the servers in the USA. And now? | One system in many countries
{good} How do you notice that something is wrong? | Monitoring
{ip} What do you say about attackers, in one minute? | Security in ten minutes
{eth} Who remembers a hundred million alarm clocks? | Solution: a job scheduler
{app} Ten people type in the same text. Who is right? | Design Google Docs
::

## The three hours of today
::plan Today's timetable
read | day-13 | This plan and questions about days 1 to 12 | 10 | first
read | staying-up | Staying up: what if this box dies? | 14 | first
read | many-regions | One system in many countries | 14 | first
break | | Stand up, drink some water | 5
read | watching | Monitoring: how you know that something is wrong | 13
read | safe | Security in ten minutes | 12
break | | A short walk through the flat | 5
do | try-scheduler | Your turn: design a job scheduler | 35 | first
read | solve-scheduler | Solution: a job scheduler | 18 | first
read | design-docs | Google Docs, designed together | 17 | first
break | | Eat something small | 5
say | review-13 | Day 13 out loud | 21
::

## After today you can
- put your finger on each box of a drawing and say what happens if it dies,
- run a system in several countries, and say who may write where,
- name four numbers for every service,
- speak about security for one good minute,
- design a job scheduler and an editor for many writers.

## Where we are in the big picture
Today is not about one box. It is about all of them.

::flow Today: every box gets the same question
User:c@0,1 | DNS:hl@1,0 | Load balancer:hl@1,1 | CDN:hl@1,2
App servers:hl@2,1 | Cache:hl@2,0 | Queue:hl@2,2
Database:hl@3,0 | File storage:hl@3,1 | Workers:hl@3,2
User > DNS
User > Load balancer
User > CDN
Load balancer > App servers
App servers > Cache
App servers > Database
App servers > File storage
App servers > Queue
Queue > Workers
::

## Warm up: what happens then?
You can answer all five with the last twelve days. The answers are in the first question below.

::stack Five small accidents
cols: It dies | What happens?
{plain} One of ten app servers | ?
{plain} The leader of the database | ?
{plain} A chat server with 100,000 open lines | ?
{plain} The Redis with the positions of all taxis in Paris | ?
{plain} A worker in the middle of its message | ?
::

!! For each box I can say: what happens, who notices it, who takes over.
!! A plan that nobody has tried is only a hope.
!! In the last ten minutes they listen for experience: failure, watching, change.

?? The five accidents: what happens?
App server: the load balancer sends people to the other nine. Leader: a follower takes over, perhaps half a minute without writing. Chat server: the phones connect to other servers and ask for everything after their bookmark. Redis with the taxis: after four seconds all have sent their position again. Worker: it has not said "got it", so another one gets the message.
?? What is an inverted index?
For each word the list of the texts in which it stands.
?? When is "nearly" not enough?
When it is about money, seats, or anything that exists only once.
?? What does "hold with an end time" save you?
Cleaning up. After a crash the thing becomes free by itself.
?? What is the outbox good for?
The change and the message about it are saved in one transaction. So nothing is saved and then forgotten.
?? What does W + R > N mean?
The machines that are asked for reading and those that were asked for writing overlap. So a read sees the newest write.
?? Why is polling every 5 seconds bad for a chat with 100 million phones?
It makes 20 million requests per second, and nearly all of them hear "nothing new".
