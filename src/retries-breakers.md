title: Retries and circuit breakers: when a call fails
sum: Another service is slow or silent. How long to wait, when to try again, when to stop asking, and why trying again can make everything worse.
words: timeout retry exponential backoff jitter retry storm circuit breaker bulkhead load shedding fallback graceful degradation cascade failure deadline
---
Your program calls another one over the network. Three things can happen: it answers, it says "error", or you hear **nothing**. The last one is the worst, because you do not know whether the work was done. Five tools help, and you should be able to say all five.

## 1. Timeout: do not wait for ever
Without a limit, one slow service pulls everybody down with it. All your workers stand and wait, and soon you are down too, although nothing is broken at your side. When one failure pulls down the next like this, it is called a **cascading failure**.

::lanes Your app server asks a dead neighbour
x: 0, 1 s, 2 s, 3 s, 4 s, 5 s
lane No timeout :: 0-5 waiting, waiting, waiting:hot
lane Timeout 1 s :: 0-1 waiting:hot; 1-1.7 give up:ok; 1.7-5 serve other people:ok
::

How long? A little more than the slow but normal answers. If 99% come within 200 ms, take about 300 to 500 ms.

## 2. Retry: ask again, but carefully
Many failures are gone after a moment. But not all:

::stack Try again?
cols: Answer | Again? | Why
{good} Timeout, 503, 502 | Yes | Probably only for a moment
{good} 429 (too many requests) | Yes, but later | The server says when: Retry-After
{hot} 400, 404, 422 | No | The question is wrong and stays wrong
{hot} 401, 403 | No | You are not allowed, again and again
{eth} 500 | Carefully | Maybe a bug, maybe not
::

Do not ask again at once. Whoever is on the ground does not need a kick. So double the pause each time: 1 s, 2 s, 4 s, 8 s. This is called **exponential backoff**. And add a bit of chance, the **jitter** that you know from the caches:

::lanes Without jitter all come back together, and hit the server again
x: 0, 1 s, 2 s, 3 s, 4 s, 5 s, 6 s, 7 s, 8 s
lane Client A :: 0-0.7 try:hot; 1-1.7 try:hot; 3-3.7 try:hot; 7-7.7 try:hot
lane Client B :: 0-0.7 try:hot; 1-1.7 try:hot; 3-3.7 try:hot; 7-7.7 try:hot
::
::lanes With jitter they are spread out
x: 0, 1 s, 2 s, 3 s, 4 s, 5 s, 6 s, 7 s, 8 s
lane Client A :: 0-0.7 try:hot; 0.8-1.5 try:ok; 2.4-3.1 try:ok
lane Client B :: 0-0.7 try:hot; 1.5-2.2 try:ok; 4.4-5.1 try:ok
::

### The storm that you make yourself
Each service in a chain tries three times. How often is the last one asked?

::flow 3 × 3 × 3 = 27 calls instead of one
Gateway:s@0,0 | Orders:s@1,0 | Payment:s@2,0 | Bank, already sick:bad@3,0
Gateway => Orders: × 3
Orders => Payment: × 3
Payment => Bank, already sick: × 3
::

So only **one** place in the chain tries again. And a retry of something that changes data needs a key, so that it counts once.

## 3. Circuit breaker: stop asking
The other service has been dead for minutes. Every request still waits for the timeout, although you already know how it ends. A **circuit breaker** works like the fuse in your house: after too many failures it opens, and nobody asks any more.

::flow The three states
Closed, all normal:ok@0,0 | Open, do not even ask:bad@2,0
Half open, one test:cache@1,1
Closed, all normal => Open, do not even ask: half of the calls failed
Open, do not even ask > Half open, one test: after 30 s
Half open, one test +> Closed, all normal: test works
Half open, one test => Open, do not even ask: test fails
::
::lanes How it feels for the users
x: 0, 10 s, 20 s, 30 s, 40 s, 50 s, 60 s
lane Payment service :: 0-1 well:ok; 1-3.5 dead:hot; 3.5-6 well again:ok
lane Breaker :: 0-1.5 closed:ok; 1.5-4.5 open: answer at once "not now":warm; 4.5-6 closed:ok
mark 4.5: test works
::

Two gains: your users get a quick answer instead of a long wait, and the sick service gets some quiet to recover.

## 4. Fallback: what do you show instead?
::stack A page with a hole is better than no page
cols: What failed | What you show
{good} Recommendations | The bestsellers from the cache
{good} The rate of the euro | The last known one, with its date
{good} Reviews | Nothing. Leave this part of the page out
{eth} Payment | Take the order, and charge the card later from a queue
::

## 5. Walls: one slow helper may not take everybody
Ten workers serve the product page. The reviews are slow today.

::cells 10 workers: how one slow helper takes them all
row Normal: price:ok, stock:ok, review:cool, free, free, free, free, free, free, free
row After 1 s: price:ok, review:hot, review:hot, review:hot, review:hot, review:hot, free, free, free, free
row After 2 s: review:hot, review:hot, review:hot, review:hot, review:hot, review:hot, review:hot, review:hot, review:hot, review:hot
note: each one waits 10 seconds. Nobody is left to answer "what does it cost?"
::

The cure: each helper gets only its own share, for example at most 2 workers may wait for reviews. The third gets a "no" at once, and the others stay free. In books this is a **bulkhead**, like the walls inside a ship.

## And if you are the one who is overloaded?
Then a quick "no" is better than a late "yes". Serve as many as you can do well, and answer the rest at once with 503. This is **load shedding**.

::plot With shedding the good answers stay, without it everything collapses
x: requests per second
y: good answers per second
xt: 0, 500, 1000, 1500, 2000
yt: 0, 500, 1000
line refuse the rest [good]: 0 0, 500 500, 1000 1000, 1500 970, 2000 950
line accept everything [hot]: 0 0, 500 500, 1000 1000, 1200 800, 1500 350, 2000 80
::

## In the right order
::steps What a good caller does
Time | How long may the user wait at all?
Breaker | Is it open? Then use the fallback at once
Call with timeout | 300 ms, not forever
Retry | At most twice, with backoff and jitter, with the same key
Fallback | Something useful instead of an error page
::

## The official words
| They say | It means |
| **Circuit breaker: closed, open, half open** | All go through, nobody does, one may try |
| **Graceful degradation (fallback)** | A simpler page instead of no page |
| **Retry storm** | Everybody tries again and makes it worse |
| **Deadline** | After this moment nobody needs the answer |

!! Every call over the network gets a timeout. I retry only what may help, with backoff and jitter, and at one place in the chain.
!! When a service is clearly down, a circuit breaker answers at once and gives it time to recover.
!! For each helper I say what the user sees when it is down.

?? Your call timed out. Do you know that nothing happened?
No. Perhaps only the answer was lost. So trying again must be harmless.
?? Why jitter?
Without it, all that failed together also come back together and hit the server at the same moment.
?? Do you retry a 404?
No. The thing does not exist, and asking again does not change that.
?? What does "half open" mean?
After a pause the breaker lets one test call through. If it works, everything goes back to normal.
?? Why can a slow helper be worse than a dead one?
The dead one gives an error at once. The slow one holds your workers until nobody is free any more.
