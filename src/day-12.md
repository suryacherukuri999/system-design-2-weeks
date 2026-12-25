title: Day 12: today's plan
sum: Finding a word in ten million texts, guessing what somebody types, counting a hundred thousand events per second, and a robot that reads the web.
words: plan day 12 timetable schedule warm up quick questions
---
Two kinds of questions come up again and again: "find it" and "count it". Both sound easy with a hundred rows. With ten billion they need a trick. And it is always the same trick: **prepare the answer before somebody asks.**

::cells Where you are
row Week 1: 1:ok, 2:ok, 3:ok, 4:ok, 5:ok, 6:ok, 7:ok
row Week 2: 8:ok, 9:ok, 10:ok, 11:ok, 12:hot, 13, 14
::

::stack Five questions, five lessons
cols: The question | The lesson
{tcp} How do you find a word in ten million texts? | Search
{good} How do suggestions come before the next letter? | Autocomplete
{ip} "Seen before?" with very little memory? | Bloom filter, and two more helpers
{eth} Which ten videos are watched most right now? | The top ten (top K)
{hot} How do you count when each click is money? | Ad clicks
::

## The three hours of today
::plan Today's timetable
read | day-12 | This plan and questions about days 1 to 11 | 9 | first
read | search-index | Search: from the word to the text | 16 | first
read | design-autocomplete | Autocomplete, designed together | 17 | first
break | | Stand up, drink some water | 5
read | small-helpers | Bloom filter and two more small helpers | 14
read | design-top-k | The top ten right now (top K), designed together | 16 | first
read | design-ad-clicks | Ad clicks, designed together | 18
break | | A short walk through the flat | 5
do | try-crawler | Your turn: design a web crawler | 35 | first
read | solve-crawler | Solution: a web crawler | 18 | first
break | | Eat something small | 5
say | review-12 | Day 12 out loud | 21
::

## After today you can
- draw an inverted index, and say how the best hit comes first,
- design the suggestions of a search box,
- say when "nearly" is enough, and name three small helpers,
- count views and clicks, and explain the difference between the two,
- design a web crawler that is polite.

## Where we are in the big picture
::flow Today: workers prepare what people will ask for
User:c@0,1 | DNS:s@1,0 | Load balancer:lb@1,1 | CDN:cache@1,2
App servers:s@2,1 | Cache:hl@2,0 | Queue:hl@2,2
Database:db@3,0 | File storage:st@3,1 | Workers:hl@3,2
User > DNS
User > Load balancer
User > CDN
Load balancer > App servers
App servers => Cache
App servers > Database
App servers > File storage
App servers => Queue
Queue => Workers
::

## Warm up: ready before, or calculated on demand?
You have seen this choice many times. What did we take? The answers are in the first question below.

::stack Five things from the last days
cols: The thing | Ready before, or on demand?
{plain} The news feed of a normal person | ?
{plain} The posts of a singer with 40 million followers | ?
{plain} A film in five sizes | ?
{plain} The driving time to the nearest taxi | ?
{plain} The balance of a seller | ?
::

!! Prepare the answer before somebody asks. Reading must be one look.
!! First ask: is "nearly" enough? It can save 99% of the memory.
!! All events about one thing go to one worker. Then its number is right.

?? The five things: ready before, or on demand?
The feed: ready before (push). The singer: fetched when somebody reads (pull). The film: all sizes before. The driving time: on demand, but only for the ten nearest. The balance: the entries are the truth, and a sum is kept ready.
?? Which command sells a seat only once?
UPDATE with the condition "still free". 0 rows changed means that somebody was quicker.
?? What is a saga?
A chain of small transactions. If one fails, opposite steps make the earlier ones good again.
?? Why does the shop keep a key for each payment?
After silence it asks again with the same key, and nobody pays twice.
?? How do you find what is near you?
My box and the eight around it, measure the distance, sort.
?? How many follower lists does a post of a normal person go to?
As many as the person has followers. In our example about 300.
?? What does a consumer group in Kafka do?
Its workers share the partitions. Each partition is read by exactly one of them.
