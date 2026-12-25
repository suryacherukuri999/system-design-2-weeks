title: Day 11: today's plan
sum: One seat for one person, a million people at ten o'clock, a trip over three companies, and money that is never lost. At the end you design Ticketmaster and a payment system.
words: plan day 11 timetable schedule warm up quick questions
---
Until now a small mistake was often fine: a number of views that is a little wrong, a car that is four seconds old. Today it is not. One seat is sold once. Money is taken once. This is the day for the word **right**.

::cells Where you are
row Week 1: 1:ok, 2:ok, 3:ok, 4:ok, 5:ok, 6:ok, 7:ok
row Week 2: 8:ok, 9:ok, 10:ok, 11:hot, 12, 13, 14
::

::stack Five questions, five lessons
cols: The question | The lesson
{hot} Two people press "buy" for the same seat. Who gets it? | Double booking
{ip} A million people come in the same second. And now? | The rush
{eth} Flight yes, hotel yes, car no. How do I go back? | Sagas
{good} How do you write down money? | The ledger
{tcp} No answer from the bank. Did it work? | Design a payment system
::

## The three hours of today
::plan Today's timetable
read | day-11 | This plan and questions about days 1 to 10 | 10 | first
read | one-seat | Double booking: one seat, two people | 15 | first
read | the-rush | The rush: when everybody comes at ten o'clock | 17 | first
break | | Stand up, drink some water | 5
do | try-tickets | Your turn: design Ticketmaster | 35 | first
read | solve-tickets | Solution: Ticketmaster | 18 | first
break | | A short walk through the flat | 5
read | sagas | Sagas: all or nothing over several services | 16 | first
read | ledger | The ledger: money that nobody can doubt | 12
read | design-payment | A payment system, designed together | 15
break | | Eat something small | 5
say | review-11 | Day 11 out loud | 21
::

## After today you can
- sell one seat to exactly one person, and hold it while they pay,
- calculate how many people may leave the waiting room per minute,
- design Ticketmaster in 30 minutes,
- explain a saga, and sort its steps in the right order,
- draw a ledger, and say what you do when the bank is silent.

## Where we are in the big picture
::flow Today: everything that must be right lies in the database
User:c@0,1 | DNS:s@1,0 | Load balancer:lb@1,1 | CDN:hl@1,2
App servers:s@2,1 | Cache:cache@2,0 | Queue:q@2,2
Database:hl@3,0 | File storage:st@3,1 | Workers:w@3,2
User > DNS
User > Load balancer
User => CDN
Load balancer > App servers
App servers > Cache
App servers => Database
App servers > File storage
App servers > Queue
Queue > Workers
::

## Warm up: which tool was it?
Today you use tools from the last ten days. Do you still know them? The answers are in the first question below.

::stack Five problems that you can solve already
cols: What happens | Which tool?
{plain} The phone sends "pay" a second time | ?
{plain} Two people want the last lamp | ?
{plain} The order is saved, but nobody tells the warehouse | ?
{plain} The bank answers very slowly today | ?
{plain} An old leader wakes up and still writes | ?
::

!! First ask which mistakes are allowed. For seats and money the answer is: none.
!! The database has the last word. Everything in front of it only keeps the crowd away.
!! Every step can fail. So for each step I know the way back.

?? The five problems: which tools?
A key for one wish. One UPDATE with a condition. The outbox. A timeout and a circuit breaker. A number that only goes up (fencing token), and the storage refuses the older one.
?? Which nine boxes do you look into, and why?
My own box and the eight around it. The nearest place may lie behind a border.
?? Why does the driver of car 42 get only one offer at a time?
First the database changes "free" to "offered". For the second rider it changes 0 rows.
?? A film is uploaded in parts. What happens if the line breaks at part 77?
Only part 77 is sent again.
?? What do two ticks mean in a chat?
The message has arrived on the phone. One tick means it is saved on the server.
?? What does "at least once" mean for your workers?
A message can come twice. So they must not mind doubles.
?? Which row would you lock first if you need two?
Always the one with the smaller number. Then nobody waits in a circle.
