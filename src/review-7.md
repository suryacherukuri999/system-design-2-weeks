title: Week 1 out loud, the big test
sum: Half of the course is done. Say all building blocks aloud, take the test over seven days, and find out what you should read again before week 2.
words: review week 1 day 7 self test recall quiz speaking practice official words vocabulary all building blocks
speak: 11
---
Next week you will put these parts together again and again. So today they must come by themselves. Take your time for this page. It is the most useful one of the week.

## The whole week in one picture
Point at each box and say: what is it for, and what would be missing without it?

::flow Nine boxes. Two sentences for each one
User:c@0,1 | DNS:s@1,0 | Load balancer:lb@1,1 | CDN:cache@1,2
App servers:s@2,1 | Cache:cache@2,0 | Queue:q@2,2
Database:db@3,0 | File storage:st@3,1 | Workers:w@3,2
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

## Say it out loud (10 minutes)
::stack One small talk for each day
cols: Explain this | Time | These words must be in it
{tcp} Day 1: the six steps of an interview | 1 min | ask, numbers, calls, drawing, deep, finish
{ip} Day 2: from the address bar to the page | 2 min | DNS, TCP, TLS, HTTP, load balancer, CDN
{app} Day 3: pay twice? Never | 1 min | key for one wish, unique, the saved answer
{eth} Day 4: how an index works, and what it costs | 1 min | tree, 4 pages, writing
{hot} Day 5: the leader dies | 2 min | follower, vote, lost moments, split brain
{good} Day 6: the news feed | 2 min | ready list, numbers, stars, cursor
{tcp} Day 7: a message comes twice | 1 min | at least once, note the number, transaction
::

## Numbers, quick
::stack Say the value. The answers are at the end of this page
cols: The question | Your answer?
{plain} Requests per second, if 1 million come in a day | ?
{plain} Writes per second on one SQL database | ?
{plain} Questions per second on one Redis | ?
{plain} Round trip from the USA to India | ?
{plain} 1 billion rows of 1 KB | ?
{plain} Open lines on one chat server | ?
::

## Which tool, and why?
::stack One word and one reason
cols: The need | Your choice?
{plain} Orders and payments, all or nothing | ?
{plain} 300,000 measurements per second, always asked by machine and time | ?
{plain} The ten best players out of ten million | ?
{plain} Make three small versions of each new photo | ?
{plain} Five teams want to hear about each order | ?
{plain} Prices on 50 screens, new every second | ?
::

## The words they use
Interviewers use the official names. Cover the simple words with your hand, and explain each name yourself.

::stack The words of day 7
cols: They say | In simple words
{plain} **Producer, consumer, broker** | Who puts in, who takes out, and the program in the middle
{plain} **Decoupling** | The two sides need not be there at the same moment
{plain} **Visibility timeout** | How long a message stays hidden after somebody took it
{plain} **Dead letter queue** | The box for messages that never work
{plain} **Partition, offset** | A part of the log, and the number of a message in it
{plain} **At least once, idempotent** | It may come twice, and the worker does not mind
{plain} **Exponential backoff, jitter** | Longer and longer pauses, with a bit of chance
{plain} **Circuit breaker, fallback** | Stop asking, and show something useful instead
{plain} **Cascading failure** | One failure pulls down the next
{plain} **Event time, watermark** | When it really happened, and when a box is closed
::

## How did it go?
::steps Be honest. Nobody sees it
Nearly everything came by itself | You are ready for week 2 | go on
Some days had holes | Read the "out loud" page of these days tomorrow morning, ten minutes each | repair
More than half was missing | Take one free day. Read only the green sentences of all lessons, and this page again | one day more
::

::stack The short way back into each day
cols: Day | Its review page
{plain} 1 and 2 | [Day 1](review-1.html) and [Day 2](review-2.html)
{plain} 3 and 4 | [Day 3](review-3.html) and [Day 4](review-4.html)
{plain} 5 and 6 | [Day 5](review-5.html) and [Day 6](review-6.html)
::

**The numbers:** 10. About 5,000. About 100,000. 230 ms. 1 TB. About 100,000.

**The tools:** A SQL database, transactions. A wide-column store, endless writes and one key. A sorted set in Redis. A queue with workers. Kafka or another topic, each team is a group. SSE, only the server sends.

!! Every box in my drawing solves one problem, and I can say which one.
!! First the need, then the kind of tool, then perhaps a product.
!! What can fail, will fail. So I say it myself, before the interviewer asks.

?? Day 1: how do you use the 45 minutes?
Ask 5, numbers 3, calls and tables 4, drawing 13, going deep 17, finish 3.
?? Day 2: TCP or UDP for a video call, and why?
UDP. A lost piece is not worth waiting for, the next one is more important.
?? Day 2: how does a server prove who it is?
With a certificate, signed by an authority that the browser trusts.
?? Day 3: PUT or POST: which one may be repeated without harm?
PUT. It sets a value, so twice is the same as once. POST needs a key.
?? Day 3: 100 requests a minute for each user. Which two numbers does your bucket have?
Its size, and how many coins come back per second.
?? Day 4: what does (user, time) give you as an index?
The rows of one user lie together, sorted by time.
?? Day 4: which three ways sell the last ticket only once?
One UPDATE with a condition, a lock, or a version number.
?? Day 5: what is a good shard key for chat messages?
The number of the chat. All messages of a chat lie together, and there are very many chats.
?? Day 5: N = 3, W = 2, R = 2. One machine is dead. Does it still work?
Yes, for writing and for reading.
?? Day 6: hit rate 99%, and it falls to 98%. How much more work has the database?
Twice as much: 2% instead of 1%.
?? Day 6: why does a star not push into the lists?
40 million writes for one post would hold up all others.
?? Day 7: the circuit breaker is open. What happens to a call?
It is answered at once, with a fallback. After a pause one test call may go through.
?? Day 7: how many readers of one group can work on 12 partitions?
At most 12.
?? Day 7: which problem does the outbox solve?
The data is saved, but the message about it gets lost. Both are written in one transaction.
