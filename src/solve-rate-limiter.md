title: Solution: a rate limiter for a million requests per second
sum: The full answer in six steps, with the sentences to say: coins, one atomic step, shards by customer, a plan for the bad day, and one giant customer.
words: rate limiter design solution lua script local counter giant customer 429 gateway rules answer
---
Read it aloud, as if you stood at the board. Compare each step with your sheet.

## 1. Ask (4 minutes)
"I first want to be sure what we build."

::stack What we agreed on
cols: What it must do | How well
{plain} Count the requests of each customer and stop them at the limit | At most 1 to 2 ms more for a request
{plain} Different limits: free 100 a minute, paid 1,000 | A few too many are fine, twice as many are not
{plain} Say when to come back | If this part is down, the API must go on
::

"I leave out: limits for whole countries, and protection against huge attacks. That is done earlier, at the CDN. Is that all right?"

## 2. Rough numbers (3 minutes)
::steps Two sums, two conclusions
Memory | 10 million customers × 100 bytes | 1 GB
Speed | each request asks once | 1 million per second
One Redis can do | about | 100,000 per second
::

"So the memory fits into one machine, but the speed does not. I need at least 10 machines, and I take 20, so that each is only half busy." This sentence is worth a lot: the number leads to the design.

## 3. Data and call (3 minutes)
"The gateway asks one question, and gets yes or no."

::note One question, one answer
allow(customer 7) || the question of the gateway
yes, 41 left || go on
no, come back in 1 second || the gateway answers 429
::

::tables Two kinds of data
[rules, in the database] plan, size of the bucket, coins per second
free, 100, 1.7
paid, 1000, 17
[buckets, in memory] customer, coins, last visit
7, 41, 12:00:03.200 !hot
8, 1000, 11:58:40.000
::

The rules are few and change rarely. The buckets are many and change a million times per second. So they live in different places.

## 4. The drawing (7 minutes)
"First the simple version, with one store."

::flow Version 1: right, but one store is too slow
Customers:c@0,0 | Gateways:lb@1,0 | App servers:s@2,0
Buckets:cache@1,1 | 429:bad@2,1
Customers > Gateways
Gateways <> Buckets: allowed?
Gateways +> App servers: yes
Gateways => 429: no
::

"One store takes 100,000 questions per second, and we have 1 million. So I cut the customers into 20 parts. From the number of the customer I calculate the shard, so the same customer always meets the same one."

::flow Version 2: the buckets are cut into shards
Customers:c@0,1 | 200 gateways:lb@1,1 | App servers:s@2,0
Shard 1:cache@2,1 | Shard 2:cache@2,2 | Shard 20:cache@2,3
Rules:db@0,3 | 429:bad@1,0
Customers > 200 gateways
200 gateways +> App servers: allowed
200 gateways => 429: too many
200 gateways > Shard 1: customer 21
200 gateways > Shard 2: customer 7
200 gateways > Shard 20
Rules ~> 200 gateways: once a minute
::

"The rules are read from the database once a minute and kept in the memory of each gateway. So a new limit works after a minute at most, and nobody asks the database at each request."

## 5. Go deep (8 minutes)
### Which way to count?
"I take the **token bucket**. A counter for each minute would allow twice the limit at the border. A list of all requests would be exact, but far too large. The bucket needs two numbers and allows a short rush, which is normal for programs."

::steps One request of customer 7, calculated
Last state | 41 coins at 12:00:03 | paid plan
Now | 12:00:05, so 2 seconds later | 2 × 17 = 34 new coins
Full? | 41 + 34 = 75, the bucket holds 1,000 | 75 coins
Take one | 74 left, write it down with the time 12:00:05 | allowed
::

### Two gateways ask at the same moment
"Reading, calculating and writing must be **one** step. Redis can run a small script as one step, and nobody gets in between."

::seq One atomic step
Gateway 1 | Shard 2 | Gateway 2
0>1: take a coin from customer 7
2>1: take a coin from customer 7
1: first one, then the other. Never mixed
1+>0: yes, 1 left
1+>2: yes, 0 left
::

### The bad day: a shard does not answer
"Then I let the requests through. The limiter is there to protect the API, it must not stop it. But I do not wait: after 5 ms the gateway goes on without an answer. And so that nobody can use this, each gateway then counts for itself, roughly."

::stack Three ways to act when the counter is silent
cols: | Good | Bad
{warm} Let everybody in | The customers can work | No protection for a while
{hot} Let nobody in | Safe | Our small helper stops the whole business
{good} **Each gateway counts for itself** | Works, and still stops a program that runs wild | A customer who uses many gateways gets too much
::

"For the login page I would decide the other way round, because there the limit keeps thieves out."

### One giant customer
"One customer has a contract for 200,000 requests per second. They all land on one shard, and it can only do 100,000. So for the giants the gateway does not fetch one coin at a time. It fetches **500 coins at once** and spends them from its own memory."

::seq A gateway fetches a handful of coins
Gateway 1 | Shard 5
0=>1: 500 coins for the giant, please
1+>0: here you are
0: the next 500 requests need no question
0=>1: 500 more, please
::

"200,000 questions per second become 400. The price: if a gateway dies, up to 500 coins are lost. For this customer that is nothing."

## 6. Finish (2 minutes)
1. "Each question costs about half a millisecond, because the shards stand in the same data centre. That is inside our 2 ms."
2. "I watch three numbers: how many requests get 429, how long a question to a shard takes, and how often a gateway had to count for itself."
3. "A new limit first runs for a day in a mode where it only **writes down** whom it would stop. So we do not lock out good customers by mistake."

## Compare with your sheet
::stack One point for each line
cols: Did you have it? | Why it matters
{good} The check stands at the gateway | Nothing expensive is done for nothing
{good} A sum that shows: one store is not enough | Numbers lead the design
{good} A way to count, with a reason and a price | You can choose
{good} One atomic step | You know what happens when many come at once
{good} A decision for the silent counter | You think of bad days
::

Did you miss the giant customer? Most people do. It is the kind of thing that they ask at the end to see how you think.

## The official words
| They say | It means |
| **Fixed window, sliding window** | By the clock minute, or over the last 60 seconds |
| **Lua script (atomic)** | Read and count as one step in Redis |
| **Fail open, fail closed** | When the counter is broken: let all in, or nobody |
| **Retry-After** | The header that says when to come again |

!! Memory fits into one machine, but a million questions per second do not. So I cut the customers into shards.
!! The limiter protects the API, so it must never be the reason why the API stands still.
!! For very large customers the gateway fetches many coins at once and spends them from its own memory.

?? Why 20 shards and not 10?
Ten would be exactly full. With 20 each one is only half busy, and there is room for the peak.
?? Why is the rule not read from the database at each request?
It changes rarely. A copy in the memory of the gateway, renewed every minute, is enough and costs nothing.
?? Which two numbers are kept for each customer?
The coins that are left and the time of the last visit.
?? What happens when a shard is silent?
The gateway waits only some milliseconds, then lets the request through and counts roughly by itself.
?? How do you try out a new limit without doing harm?
Let it only write down whom it would have stopped, look at the list, and switch it on after that.
