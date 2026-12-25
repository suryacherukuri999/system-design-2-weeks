title: Chat 2: one tick, two ticks
sum: The way of one message from Anna to Ben: save it, number it, bring it, confirm it. And every place on this way where something can break.
words: chat message delivery ticks delivery receipt read receipt acknowledgement client id sequence number order offline push catch up gap bookmark
---
A chat makes three promises. A message **never gets lost**. It **never appears twice**. And everybody in the chat sees **the same order**. The network helps with none of them. We keep them with a few numbers.

> ex: A registered letter|The post office takes your letter and gives you a receipt. Later you get a second paper: the letter was handed over. And when an answer comes, you know that it was read. The ticks in a chat are exactly these receipts.

::seq What the ticks mean
Anna | Our servers | Ben
0>1: "Lunch?"
1: save it
1+>0: one tick: we have it
1>2: "Lunch?"
2+>1: got it
1+>0: two ticks: it is on his phone
2>1: Ben opens the chat
1+>0: blue ticks: he has read it
::

In books the two ticks are called **delivery receipt**, and the blue ones **read receipt**.

## First save, then the tick
One tick is a promise: from now on it cannot get lost. So it may go out only **after** the message lies safely in the database. Look what happens otherwise:

::seq The tick came too early
Anna | Server | Database
0>1: "Lunch?"
1+>0: one tick
1x>2: save it || the server dies in this moment
0!: she sees a tick, and the message is gone
::

## Three numbers do all the work
::stack Three numbers, three jobs
cols: The number | Who gives it | What it is good for
{tcp} **a1**, the own number | Anna's phone, before sending | The same message twice is noticed
{good} **58**, the number in the chat (sequence number) | The server, with one counter for each chat | The same order for everybody
{ip} **55**, the bookmark | Ben's phone | "Give me everything after 55"
::

### The own number: when a tick gets lost
::seq The message comes twice and is saved once
Anna | Server | Database
0>1: a1 "Lunch?"
1>2: a1 is new, save it as 58
1x>0: one tick || lost on the way
wait 0: 5 seconds without a tick
0>1: a1 "Lunch?"
1>2: do we know a1?
2>1: yes, it is number 58
1+>0: one tick
::

This is the "key for one wish" from [day 3](safe-repeats.html). Here the phone makes it for each message.

### The number in the chat: who was first?
Could we not simply sort by the time on the phones? Ben's clock is two minutes slow. See what that does:

::tables The same two messages, sorted in two ways
[by the clocks of the phones] time, from, text
18:02, Ben, Yes! !hot
18:03, Anna, Lunch?
[by the number of the chat] number, from, text
58, Anna, Lunch? !ok
59, Ben, Yes! !ok
::

On the left the answer stands before the question. So we do not trust the clocks. Each chat has **one counter**, and taking the next number is one atomic step. If Anna and Ben write in the same moment, one gets 58 and the other 59, and both phones show the same order.

> tip: Only one counter for each chat|Nobody ever compares a message of chat 7 with one of chat 9. So we do not need one counter for the whole world, which would be a terrible bottleneck. We have millions of small ones.

### The bookmark: what have I missed?
Ben's phone remembers the last number it has. After any break it says this number, and gets the rest.

::cells Ben was in a tunnel
row Chat 7: 54:ok, 55:ok, 56:new, 57:new, 58:new
ptr 1: Ben's bookmark
brace 2-4: "everything after 55"
::

The numbers show also a hole, right in the middle of the talk:

::cells 58, then 60. Something is missing
row Ben's phone: 57:ok, 58:ok, 59?:gap, 60:new
note: The phone asks: "please send me 59"
::

## Ben's phone is off
::seq The message waits for him
Anna | Our servers | Apple or Google | Ben
0>1: "Lunch?"
1: saves it as 58
1+>0: one tick
1: list: Ben is nowhere
1>2: "Ben has a new message"
2~>3: a small push message
wait 3: later the phone is on again
3>1: I have everything up to 55
1>3: 56, 57, 58
1+>0: two ticks
::

The beautiful part: it does not matter **why** Ben missed something. Phone off, tunnel, a dead server. There is one single cure for everything: "everything after 55".

## The whole way, with all servers
::seq Both are online
Anna | Chat server 1 | App server | Chat server 7 | Ben
0>1: a1 "Lunch?"
1>2: a1 "Lunch?"
2: saves it as 58
2+>0: saved, one tick
2: list: Ben is on 7
2>3: 58 for Ben
3>4: 58 "Lunch?"
4+>3: got 58
3+>2: Ben has 58
2+>0: two ticks
::

All of this takes about 100 milliseconds, if both live on the same continent.

::stack Every place where it can break
cols: What breaks | What saves us
{hot} The line of Anna, before the tick | Her phone sends a1 again
{hot} Chat server 7, before Ben has it | Ben connects again and says his bookmark
{hot} The list is old, Ben is not on 7 | The message is saved. Ben gets it at his next contact
{hot} "Got 58" is lost | Ben gets 58 again. His phone has it already and ignores it
::

> note: Two devices, two bookmarks|Ben also has a laptop. Each device has its own line and its own bookmark. So each one gets everything, at its own time.

## The official words
| They say | It means |
| **Client generated ID** | The phone gives the number, so a repeated message is noticed |
| **Acknowledgement (ack)** | "I have it" |
| **Offline inbox** | What waits for a phone that was off |
| **At least once** | It may come twice, and the copy is dropped |

!! First I save, then I send the tick, then I deliver. A tick is a promise.
!! Each chat has its own counter. So the order is the same on every phone, and I do not trust any clock.
!! After every break the phone says its last number and gets everything after it. One cure for all kinds of trouble.

?? What do one tick, two ticks and blue ticks mean?
The server has saved it. It is on Ben's phone. Ben has opened the chat.
?? Why does Anna's phone give the message a number of its own?
If the tick is lost, the phone sends it again. With the same number the server sees that it has this message already.
?? Why not sort by time?
The clocks of the phones are not right. An answer could stand before its question.
?? Ben gets the numbers 58 and 60. What does his phone do?
It sees the hole and asks for 59.
?? The list says "Ben is on server 7", but that is wrong. Is the message lost?
No, it was saved first. At his next contact Ben says his bookmark and gets it.
