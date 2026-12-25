title: Your turn: design a rate limiter
sum: Your first real interview question. You know all the parts, now put them together. 25 minutes, one sheet, one clock.
words: practice design a rate limiter exercise hints your turn
clock: 25
---
This question is asked very often, because it is small and still has everything: numbers, a choice between several ways, many machines, and something that can break.

> note: The question|"We have a public API. Each customer may only send a certain number of requests. Design the part that watches over this."

::seq What they want to see from outside
Customer's program | Your part | App servers
0>1: request 1 to 100
1+>2: go on
0>1: request 101 in the same minute
1=>0: 429, too many, come back a little later
::

## Your clock
::lanes 25 minutes
x: 0, 5, 10, 15, 20, 25
lane Ask :: 0-0.8 4 min:cool
lane Numbers :: 0.8-1.4 3 min:cool
lane Data and call :: 1.4-2 3 min:cool
lane Drawing :: 2-3.4 7 min:ok
lane Two hard places :: 3.4-5 8 min:hot
::

When it rings, take two more minutes for the finish: the weakest place, what you would watch, and what you would do next.

## If you ask, you get these answers
Cover the right side first. Which questions would **you** ask?

::stack The interviewer answers
cols: You ask | They answer
{plain} How many customers, how many requests? | 10 million customers, up to 1 million requests per second together
{plain} How many machines take the requests? | About 200 gateways
{plain} The same limit for everybody? | No. Free: 100 a minute. Paid: 1,000 a minute. And we change it sometimes
{plain} How exact must it be? | A few too many are fine. Twice as many is not
{plain} How much slower may a request get? | 1 or 2 ms, not more
{plain} And if your part is down? | You tell me!
::

## A start for the drawing
::flow What stands at the question marks?
Customers:c@0,0 | 200 gateways:lb@1,0 | App servers:s@2,0
? (1):x@1,1 | ? (2):x@0,1
Customers > 200 gateways
200 gateways > App servers: allowed
200 gateways <> ? (1): how many so far?
? (2) ~> 200 gateways: who may do how much?
::

Two things to think about while you draw: how large is ? (1), and can **one** machine do it?

## The two hard places
::cells Pick your two. The first two are the ones they ask for most
row Hard: two gateways count at once:hot, the counter is down:hot, one giant customer:warm, which way to count:warm
::

## When the clock has rung
::steps You are good if you have this
A way of counting, with a reason | "Coins, because a short rush is fine"
A sum for the memory and one for the speed | 10 million customers, 1 million per second
A picture with four boxes | and one request walks through it
One atomic step | so that 200 gateways count together
A decision for the bad day | what happens when the counter does not answer
::

Start now. The hints below open one by one.

!! May I assume that a few requests too many are fine, if it stays quick?
!! The limiter stands at the gateway, before any expensive work is done.
!! Each request asks the counter once, so the counter must answer in less than a millisecond.

?? Hint 1: Where does the check stand?
At the gateway. There each request comes by, and the login has just been checked, so you know the customer.
?? Hint 2: What do I store for each customer?
With coins: how many are left, and when the last visit was. Two small numbers.
?? Hint 3: How much memory is that?
10 million customers × about 100 bytes = 1 GB. That fits into one machine.
?? Hint 4: And how many questions per second?
1 million. One Redis answers about 100,000. So how many do you need, and how do you decide who goes where?
?? Hint 5: What if the counter does not answer?
Think of the customer: is it worse when they cannot work, or when they can send too much for a minute?
