title: Queues: work that can wait
sum: Do now what the user needs now, and put the rest into a queue. How a message lives, what happens when a worker dies, and how many workers you need.
words: message queue producer consumer message broker worker ack visibility timeout dead letter queue topic back pressure decoupling rabbitmq sqs
---
Anna presses "Buy". The shop must save the order. But it also wants to send an email, write the invoice and tell the warehouse. If all this happens while she waits, two bad things follow.

::seq Everything at once: slow, and one failure breaks all
Anna | Shop | Email | Invoice
0>1: buy
1>2: send an email
2>1: done, 800 ms
1>3: write the invoice
3=>1: error || the invoice program is down
1=>0: sorry, your order failed
::

> ex: The kitchen of a restaurant|The waiter does not stand beside the cook until the soup is ready. The waiter pins the order to the board and serves the next guest. The cooks take one order after another. The board is the **queue**.

::flow With a queue
App servers:s@0,1 | Queue:q@1,1
Email worker:w@2,0 | Invoice worker:w@2,1 | Warehouse worker:w@2,2
App servers > Queue: order 7
Queue > Email worker
Queue > Invoice worker
Queue > Warehouse worker
::

Whoever puts messages in is the **producer**. The workers are the **consumers**. The program in the middle is the **message broker**.

::seq Now Anna waits only for the important part
Anna | Shop | Queue | Worker
0>1: buy
1: save the order
1>2: order 7 is there
1+>0: thank you! || after 50 ms
2>3: order 7
3: email, invoice ...
3+>2: done, delete it
::

## What you gain
::stack Why people love queues
cols: Gain | Example
{good} **Quick answer** | 50 ms instead of 3 seconds
{tcp} **Failures stay small** (decoupling) | The invoice program is down for an hour? The messages wait, and nothing is lost
{ip} **Peaks become flat** | On a day with a sale orders come ten times as fast. The workers go on at their own speed
::

::plot A peak arrives, the queue holds it, the workers go on calmly
x: minutes
y: orders per second
xt: 0, 10, 20, 30, 40, 50, 60
yt: 0, 100, 200, 300, 400
line [hot]: 0 60, 10 60, 15 380, 25 380, 30 60, 60 60
line : 0 60, 10 60, 13 180, 50 180, 53 60, 60 60
mark 20 380 a: orders arriving
mark 42 180 a: orders worked off
::

## The life of a message
A message is not deleted when a worker takes it. It only becomes **invisible** for a while (the **visibility timeout**). It is deleted when the worker says "done". So nothing is lost if a worker dies.

::seq The worker dies, the message comes back
Queue | Worker 1 | Worker 2
0>1: message 7 || invisible for 30 seconds
1!: dies in the middle
wait 0: no "done" after 30 s
0=>2: message 7 || visible again
2+>0: done
0: delete message 7
::

## Messages that never work
Some message is broken, and every worker fails on it. Without a rule it would come back for ever.

::flow Try a few times, then put it aside
Queue:q@0,0 | Worker:w@1,0 | Done:ok@2,0
Dead letter queue:bad@1,1 | A person looks at it:c@2,1
Queue > Worker
Worker +> Done: works
Worker ~> Queue: error, later again
Worker => Dead letter queue: failed 5 times
Dead letter queue > A person looks at it
::

The box for problem cases is called **dead letter queue**. Set an alarm for it. It should always be empty.

## One receiver, or all of them?
There are two kinds, and interviewers like to ask for the difference.

::flow A queue: each message goes to one worker. They share the work
Queue:q@0,0 | Worker A, message 1:w@1,0
Worker B, message 2:w@1,1
Queue > Worker A, message 1
Queue > Worker B, message 2
::

::flow A topic: each message goes to every group
Order 7 is paid:c@0,1 | Topic orders:q@1,1
Email service:s@2,0
Warehouse:s@2,1
Statistics:s@2,2
Order 7 is paid > Topic orders
Topic orders > Email service
Topic orders > Warehouse
Topic orders > Statistics
::

You know the second one from day 3 as **publish and subscribe**. Its beauty: next month a new service "bonus points" can listen too, and nobody has to change the shop.

## How many workers?
A small sum that shows you can calculate:

::steps 200 messages per second, each takes half a second
In work at the same time | 200 × 0.5 | 100
Workers | 100, and some air for bad moments | about 130
What if one machine runs 10 of them? | 130 / 10 | 13 machines
::

Then watch one number: **how old is the oldest message?** If it grows, the workers are too slow. Start more of them, or tell the producers to slow down. The second is called **back pressure**.

> warn: When not to use a queue|If the user needs the answer now ("is my password right?"), a queue only makes it slower and harder. Use it for work that may happen a moment later.

## The official words
| They say | It means |
| **Acknowledgement (ack)** | "I am done with this one" |
| **Dead letter queue (DLQ)** | The place for messages that fail again and again |
| **Backpressure** | Telling the sender to go slower |

!! While the user waits I do only the needed part. The rest goes into a queue, so peaks and failures do not reach the user.
!! A message is deleted only after the worker says "done". So nothing gets lost, but a message can come twice.
!! After some tries a message goes into the dead letter queue with an alarm, so that one bad message does not hold up the others.

?? What happens to a message when the worker dies?
Nobody said "done", so after a time limit it becomes visible again and another worker takes it.
?? What is the difference between a queue and a topic?
In a queue each message goes to one worker. In a topic every group gets it.
?? 500 messages per second, 200 ms each. How many workers at least?
500 × 0.2 = 100.
?? What do you watch first in a queue system?
The age of the oldest message, and whether the dead letter queue is empty.
?? Name three things you would put into a queue in a photo app.
Making small versions of a photo, filling the lists of the followers, sending notifications.
