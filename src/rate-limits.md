title: Rate limits: how much is allowed?
sum: "At most 100 requests a minute." Four ways to count, the trap in the simplest one, the bucket that most companies use, and how many servers count together.
words: rate limiting rate limiter token bucket leaky bucket fixed window sliding window log counter 429 retry-after redis incr atomic fail open fail closed burst throttling
---
"Each customer may send 5 requests per minute." It sounds simple. But what does "per minute" mean exactly? And who counts, when there are 200 servers?

::stack Why have a limit at all?
cols: Reason | Example
{hot} **Attackers** | Somebody tries a million passwords
{eth} **Mistakes** | A customer's program has a loop and asks 5,000 times per second
{tcp} **Fairness** | One large customer must not slow down all small ones
{good} **Money** | Each text message costs something. The free plan gets 100 a day
::

Holding somebody back like this is also called **throttling**. Too much? Then the answer is 429, and it says when to come back:

::note The answer when it was too much
HTTP/1.1 429 Too Many Requests || the number for "slow down"
Retry-After: 30 || try again in 30 seconds
X-RateLimit-Limit: 5 || allowed per minute
X-RateLimit-Remaining: 0 || nothing left
::

::flow The check stands at the entrance, before any expensive work
User:c@0,0 | Gateway with limiter:hl@1,0 | App servers:s@2,0
Counters:cache@1,1 | 429:bad@2,1
User > Gateway with limiter
Gateway with limiter <> Counters: how many so far?
Gateway with limiter +> App servers: fine
Gateway with limiter => 429: too many
::

Who is counted? The user, or the key of the customer. Only if there is no login, the IP address. (Careful: a whole school may stand behind one address.)

## Way 1: a counter for each minute
At the full minute the counter goes back to 0. This is the **fixed window**.

::cells Limit 5 per minute
row Minute 1: 1:ok, 2:ok, 3:ok, 4:ok, 5:ok, 6:hot, 7:hot
row Minute 2: 1:ok, 2:ok, 3:ok
brace 0-2: a new minute, a new counter
::

Simple and small. But look at the border between two minutes:

::lanes The trap: 10 requests in half a minute, although only 5 per minute are allowed
x: 10:00:00, 10:00:30, 10:01:00, 10:01:30, 10:02:00
lane Requests :: 1.5-2 5 requests:hot; 2-2.5 5 requests:hot
lane Counter :: 0-2 minute 1: 5 of 5; 2-4 minute 2: 5 of 5
mark 2: counter back to 0
::

And it can be worse: five in the last second of the old minute, five in the first second of the new one. That is twice the limit, almost at once.

## Way 2: remember each request
Write down the time of **every** request. For a new one, throw away all that are older than a minute, and count the rest. This is the **sliding log**. It is exact, but it needs a lot of memory: 10,000 requests are 10,000 entries.

## Way 3: two counters and a little sum
Keep only two numbers: this minute and the last one. Of the last one take only the **part** that still lies inside "the last 60 seconds". This is the **sliding window**.

::lanes It is 10:01:15, so a quarter of the new minute is over
x: 10:00:00, 10:00:30, 10:01:00, 10:01:30, 10:02:00
lane Counters :: 0-2 last minute: 8; 2-4 this minute: 3
lane We look at :: 0.5-2 75% of the last minute:warm; 2-2.5 and this:ok
mark 2.5: now
::

8 × 75% + 3 = **9**. With a limit of 10, one more is allowed. Not perfectly exact, but very close, with two numbers for each user.

## Way 4: the bucket with coins
This one is used the most: the **token bucket**.

> ex: Coins that fall from the ceiling|Everybody has a bucket with room for 4 coins. Each second one coin falls in. If the bucket is full, the coin is lost. Each request costs one coin. No coin, no entry.

::cells Bucket with room for 4, one new coin per second
row Second 0, full: o:warm, o:warm, o:warm, o:warm
row 3 requests come: o:warm, used:dim, used:dim, used:dim
row Second 1: o:warm, o:warm, used:dim, used:dim
row 3 requests come: used:dim, used:dim, 429:hot, -:dim
row Second 2: o:warm, -:dim, -:dim, -:dim
::

You choose two numbers. **The size of the bucket**: how large a sudden rush (a **burst**) may be. **The speed of the coins**: how much is allowed in the long run. This fits real people: nothing for a while, then five clicks quickly.

And nobody has to throw coins every second. You only keep "how many coins" and "when was the last visit", and calculate the new coins when the next request comes.

A cousin is the **leaky bucket**: requests wait in a bucket and leave it at an even speed. You take it when a machine behind must never be hurried.

::stack Side by side
cols: Way | Memory per user | Good | Bad
{eth} **Counter per minute** (fixed window) | 1 number | Simplest | Twice the limit at the border
{hot} **Every request** (sliding log) | Every request | Exact | Much memory
{tcp} **Two counters** (sliding window) | 2 numbers | Nearly exact, small | A little rough
{good} **Coins** (token bucket) | 2 numbers | Allows short rushes | Two settings to choose
{ip} **Even flow** (leaky bucket) | A queue | Even output | A rush has to wait
::

## Many servers must count together
If each of 10 servers counts for itself, a user gets 10 times the limit. So the numbers lie in a shared, quick store: **Redis**. But not like this:

::seq Both servers read 9, and both let one through
Gateway 1 | Redis | Gateway 2
0>1: GET count
1>0: 9
2>1: GET count
1>2: 9
0>1: SET 10
2=>1: SET 10 || should be 11
::

Reading and writing are two steps, and somebody else slips in between. So use **one** step that adds and answers:

::seq Right: one step that adds and answers
Gateway 1 | Redis | Gateway 2
0>1: INCR count
1>0: 10, still fine
2>1: INCR count
1=>2: 11, too many
::

A step that cannot be interrupted is called **atomic**. Redis has many of them, and it can also run a small script of yours as one step.

> tip: And if Redis is down?|**Let everybody in** for normal pages (**fail open**): a missing limit is better than a closed shop. **Let nobody in** for the login (**fail closed**): there the limit protects against thieves. Say this in the interview before they ask.

!! I take the token bucket: its size allows a short rush, the speed of the coins is the long-term limit.
!! The counters lie in Redis and change in one atomic step, so that many servers count together.
!! I answer 429 with the time to come back, and I decide for each feature what happens when the counter is down.

?? What is the trap of the fixed window?
At the border of two minutes a client can send twice the limit almost at once.
?? A bucket has room for 10 coins and gets 2 per second. How large is the largest rush, and how fast in the long run?
A rush of 10, and in the long run 2 per second.
?? The limit is 100. Last minute 80, this minute 30, and half of it is over. Is one more allowed?
80 × 50% + 30 = 70. Yes.
?? Why is "read the counter, then write it" wrong?
Another server can count in between, and one request is lost. One atomic step does both.
?? Whom do you count when nobody is logged in?
The IP address. But many people can share one, so the limit must be generous.
