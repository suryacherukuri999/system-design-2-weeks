title: Design a payment system together
sum: Buyers pay, sellers get their money, and every part in between can fail. Not fast, but right. Step by step, with a stop before each decision.
words: payment system design stripe marketplace payout reconciliation hot account fraud settlement
---
This time we design together. Before each step there is a stop. Think for half a minute, then read on.

> note: The question|"Design the payment system for a marketplace. Buyers pay by card, sellers get their money once a week, and we keep a small fee."

## 1. Ask
> tip: Stop|Which questions would you ask? Which sentence must never be broken?

::stack Agree on this
cols: What it does | How well
{plain} Take money from buyers | Never twice, never lost
{plain} Give money back | Also after months
{plain} Pay the sellers, once a week | Every cent can be explained
{plain} 1 million payments a day | We keep the books for 10 years
::

## 2. Rough numbers
> tip: Stop|1 million payments a day. Is that much?

::steps It is not about speed
Payments | 1 million / 100,000 | 10 per second
At the peak | three times as much | 30 per second
Writes | about 10 for each payment (states, entries, messages) | 300 per second
Storage | 1 million × 2 KB × 365 days × 10 years | about 7 TB
::

Say it out loud: **"This is a small system by numbers. It is not about being fast. It is about being right."** Many candidates begin to talk about shards here. One good SQL database with followers is enough for a long time.

## 3. API and data
> tip: Stop|What must be in the call "pay", so that pressing twice is harmless?

::note Three calls
POST /payments { "order": 7, "amount": 3000, "card": "card_x71", "key": "8f3a" } || 3000 cents. The key comes from the shop
GET /payments/pay-7 || "sent", "paid", "failed" or "not clear yet"
POST /payments/pay-7/refund { "amount": 3000, "key": "b702" } || giving back needs a key too
::

::tables Three tables
[payments] id, order, amount, state, key
pay-7, 7, 3000, sent, 8f3a !warm
[entries] id, payment, account, amount
1, pay-7, card of Anna, -3000 !hot
2, pay-7, seller Ben, +2900 !ok
3, pay-7, our fee, +100 !ok
[outbox] id, message, sent
51, pay-7 was paid, no
::

The key has a unique rule. So a second row with the same key is impossible.

## 4. The drawing
> tip: Stop|Draw it first. Who talks to the payment company? Where are the books? Who tells the others?

::flow The payment system
Shop:c@0,0 | Payment service:hl@1,0 | Payment company:x@2,0
Books, SQL:db@1,1 | Webhook receiver:s@2,1
Workers:w@0,1 | Queue:q@1,2 | Nightly check:w@2,2
Shop > Payment service: pay
Payment service > Payment company: charge
Payment service > Books, SQL
Payment company ~> Webhook receiver: it is paid
Webhook receiver > Books, SQL
Books, SQL ~> Queue: outbox
Queue > Workers: email, parcel
Nightly check > Books, SQL
::

## 5. Go deep
### They also call us
Some payments take longer: a bank wants to ask Anna for a code, or it needs a day. When the payment company knows the end, it **calls us**. This is a webhook (day 3). The same payment can now be reported in two ways: by the answer, and by the webhook. And in any order.

::steps What to do with such a call
Is it really them? | Check the signature
Do I know it already? | It may come twice. Look at its number
Save it | First save, then answer 200. Otherwise it comes again
Then work | Change the state only if this step is allowed: from "sent" to "paid", never from "given back" to "paid"
::

### Saved and told, in one step
> tip: Stop|"Paid" stands in the database, and then our server dies before it tells the warehouse. How do you prevent that?

::flow One transaction for three things
State is paid:db@0,0 | Three entries:db@0,1 | Row in the outbox:db@0,2
Messenger:w@1,1 | Queue:q@2,1 | Warehouse:s@3,0
Email:s@3,2
Row in the outbox > Messenger
Messenger > Queue
Queue > Warehouse
Queue > Email
zone One transaction@0,0,0,2
::

You know the outbox from day 7. This is its most famous place.

### The account that everybody writes to
Every payment gives something to "our fee". If you change the **balance** of this account each time, all payments wait for this one row. It is the hot row from this morning. So: write only the **entries**, because new rows do not disturb each other. The balance is added up later, once a minute.

::cells Adding rows is easy, changing one row is not
row Bad: balance 100:hot, balance 101:hot, balance 102:hot, everybody waits:hot
row Good: +1:ok, +1:ok, +1:ok, nobody waits:ok
note: once a minute a worker adds up the new rows
::

### Paying the sellers
Once a week a job goes through all sellers: "sum of the entries since the last time". It writes the entries for the payout, and a row "please send 1,240.50 to Ben" with its **own key**. A worker sends it to the bank. If the job runs twice, the key (seller and week) exists already, and nothing is paid twice.

### Every night: compare
Trust nobody, not even yourself. Every night the payment company sends a list of all its payments. A job compares it line by line with our books. This is called **reconciliation**.

::tables Three cases, every night
[comparison] payment, ours, theirs, what to do
pay-7, 30, 30, fine !ok
pay-8, 50, -, did our request arrive? !warm
pay-9, -, 20, money without an order! !hot
::

This finds everything that all other nets have missed. The differences go to a person.

### When something breaks
::stack Four bad days
cols: What happens | What we do
{plain} No answer from the payment company | "Not clear yet". Ask again with the same key, or wait for the webhook
{plain} The payment company is down | A circuit breaker, and a second company as a reserve
{plain} Our database is down | Take no payments. Better closed than wrong
{plain} Somebody tries 200 stolen cards | Count tries per person and address, and stop early
::

"Better closed than wrong" is the choice from day 5: **correct or open**. With money you take correct.

## 6. Finish
Three sentences: "The weakest point is the one database, so it has a follower that has confirmed every write, and a tested failover. I watch how many payments stay in 'not clear' and how many differences we find each night. With more time I would talk about several currencies and about fraud."

## The official words
| They say | It means |
| **PSP (payment service provider)** | The company that talks to the card networks |
| **Authorize, capture** | Reserve the money, and take it later |
| **Idempotency key** | One number for one payment |
| **Tokenization (PCI DSS)** | We keep a stand in for the card, never the card |
| **Refund, chargeback** | We give it back, or the bank takes it back |

!! By numbers this is a small system. It is about being right, not about being fast.
!! The state, the entries and the message for the others are written in one transaction.
!! Every night I compare my books with the list of the payment company. This finds what all other nets have missed.

?? 1 million payments a day: how many per second, and what follows from it?
About 10, at the peak 30. One SQL database is enough. The difficult part is being right.
?? The webhook "paid" comes twice. What happens?
Its number is known already. We answer 200 and change nothing.
?? Why do you not change the balance of "our fee" with each payment?
It is one row, and all payments would wait for it. New entries do not disturb each other. The sum is made later.
?? What is reconciliation?
Comparing our books with the list of the payment company, line by line, every night.
?? The database is down. Do you still take payments?
No. Without the books nobody knows what is true. Better closed than wrong.
