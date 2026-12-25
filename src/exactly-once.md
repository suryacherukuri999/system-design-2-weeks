title: Exactly once, and the outbox
sum: A message can get lost, or come twice. Why "exactly once" does not exist on the way, how it still counts only once, and the outbox that never forgets.
words: at least once at most once exactly once idempotent consumer duplicate deduplication outbox transactional debezium cdc change data capture
---
The shop sends "charge 30 dollars" and hears nothing. What happened? There are three stories, and from outside they look exactly the same.

::cells Three stories that look exactly the same from outside
row Story A: the message got lost:hot
row Story B: money was taken, the answer got lost:warm
row Story C: it is just slow:cool
note: the sender cannot see which one is true
::

If you send it again, Anna may pay twice. If you do not send it again, she may get her lamp for nothing. You must choose what you promise.

## Three promises
::stack What can be promised
cols: Promise | Send again? | Can be lost? | Can come twice?
{tcp} **At most once** | No | Yes | No
{ip} **At least once** | Until "got it" | No | Yes
{good} **Exactly once** (in effect) | Until "got it" | No | Comes twice, but counts once
::

The whole difference is **when the worker says "done"**: before the work, or after it.

::seq The same crash, two moments for "got it"
Queue | Worker
--- at most once: "got it" first
0>1: message 7
1>0: got it
1!: dies before the work
0: 7 is gone, nobody did it
--- at least once: "got it" last
0>1: message 8
1!: dies before the work
0: no answer for 8
0>1: message 8, once more
1+>0: got it || work is done
::

On the way through the network, "exactly once" does not exist. Nobody can build it. But you can reach the same **result**:

::flow The recipe
At least once:s@0,0 | Ignore doubles:s@0,1 | Counts exactly once:ok@1,0
At least once +> Counts exactly once: nothing is lost
Ignore doubles +> Counts exactly once: nothing counts twice
::

## The worker that does not mind
The worker notes the number of each message it has finished, **in the same transaction** as the work itself. A number can stand there only once.

::seq The worker dies, and it does not matter
Queue | Worker | Database
0>1: message 640
1>2: balance 60 + number 640 || one transaction
1!: dies before "done"
0>1: message 640 again
1>2: balance 60 + number 640
2=>1: 640 is there already
1+>0: done
::

Such a worker is called **idempotent**: doing a thing twice changes no more than doing it once. You know the word and the idea from the payment key of day 3. It is the same trick at another place.

::stack Which steps are harmless by themselves?
cols: The step | Twice?
{good} "Set the price to 25" | Harmless. The result is the same
{good} "Put post 907 into the sorted list" | Harmless. It is there only once
{hot} "Add 10 to the balance" | Dangerous. Note the number of the message
{hot} "Send an email" | Dangerous. Give the number along, and look into your notes first
::

## The other hole: saved, but never told
The app server saves the order and then tells the queue. What if it dies exactly in between?

::seq The program dies exactly in between
App server | Database | Queue
0>1: save order 7
1+>0: saved
0!: dies
--- The order exists. Nobody will ever pack it
::

Turned around it is no better: first the queue, then the database. If it dies in between, the warehouse packs an order that does not exist.

The way out you saw on day 4: **the outbox**. The message is written into a table, in the same transaction as the order. Both are there, or none.

::flow One transaction for both, and a messenger who comes later
App server:s@0,0 | Table orders:db@1,0
Table outbox:db@1,1 | Messenger:w@1,2 | Queue:q@0,2
App server > Table orders: order 7
App server > Table outbox: message about 7
Table outbox > Messenger
Messenger > Queue
zone One transaction@1,0,1,1
::

::seq Every second: is there anything new?
Messenger | Outbox | Queue
0>1: give me 100 new rows
1>0: 903
0>2: OrderPaid, number 903
2+>0: got it
0>1: mark 903 as sent
::

If the messenger dies after sending and before "mark as sent", it sends the message again. That is fine, because our workers do not mind doubles.

And the comfortable way: nobody asks every second. A small program reads the **log** of the database and passes on each change. You met this idea yesterday as change data capture.

::flow Nobody has to ask any more
App server:s@0,0 | Database:db@1,0 | Its log:db@2,0
Kafka:q@1,1 | Log reader:hl@2,1
App server > Database
Database > Its log
Its log > Log reader
Log reader > Kafka
::

> tip: The sentence they wait for|"The queue delivers at least once. My workers note the number of each message in the same transaction as the work. So each message counts exactly once."

## The official words
| They say | It means |
| **Effectively once** | It may come twice, but it counts once |
| **Idempotent consumer** | A second copy changes nothing |
| **Transactional outbox** | The change and the news in one transaction |
| **CDC (Debezium)** | Reads the log of the database and sends the news |

!! Exactly once on the way does not exist. At least once, plus a worker that ignores doubles, gives the same result.
!! The note "message 7 is done" is written in the same transaction as the work.
!! With an outbox the order and its message are saved together. So nothing is saved and then forgotten.

?? What does idempotent mean?
Doing a thing twice changes no more than doing it once.
?? The worker says "got it" before the work and then dies. What is lost?
The message. That is "at most once".
?? Is "set the status to paid" dangerous if it comes twice?
No. The result is the same. "Add 10 to the balance" would be dangerous.
?? Which problem does the outbox solve?
The order is saved, but the program dies before it can tell the queue. With the outbox both are written in one transaction.
?? The messenger of the outbox sends a message twice. Is that bad?
Not if the receivers ignore doubles. And they must do that anyway.
