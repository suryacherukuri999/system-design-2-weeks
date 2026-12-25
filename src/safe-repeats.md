title: Idempotency: when a request comes twice
sum: Answers get lost, so phones and programs try again. How to make sure that a second try never charges a card twice, and that two people do not overwrite each other.
words: idempotency idempotent idempotency key retry duplicate payment unique constraint etag if-match optimistic concurrency version 409 412
---
> ex: The lift button and the sugar|You press the button of the lift five times. One lift comes. Pressing again changed nothing. Now put sugar into your tea five times. That is not the same! Paying is like sugar. This lesson turns it into a lift button.

## The problem: the answer gets lost
::seq The money was taken, but the phone does not know it
Phone | Shop | Bank
0>1: pay 40 for order 51
1>2: take 40
2+>1: done
1x>0: done || the connection breaks here
0: nothing came. Did it work?
0>1: pay 40 for order 51 || so it tries again
1=>2: take 40
2=>0: 80 gone instead of 40
::

From the side of the phone, three things look exactly the same: the request never arrived, the shop is still working, or only the answer got lost. So the phone **must** try again. The server has to make that harmless.

## Some things are safe by themselves
Doing something twice leaves the same state as doing it once: such an action is called **idempotent**. It is a hard word, but interviewers like it.

::stack Look at the state afterwards, not at the answer
cols: Command | Once | Twice | Safe?
{good} "The status is: paid" | paid | paid | Yes
{good} "The email is: anna@x.com" | anna@x.com | anna@x.com | Yes
{good} "Delete photo 7" | gone | still gone | Yes
{hot} "Add 10 to the balance" | +10 | +20 | No
{hot} "Make a new order" | 1 order | 2 orders | No
::

The first trick costs nothing: **say what the result shall be, not what to change.** "Set the count to 3" is safe. "One more" is not. That is why GET, PUT and DELETE are safe to repeat, and POST is not.

## The cure for all others: a key
The phone makes a long random number, **once for each press of the button**, and sends it with every try. This is the **idempotency key**.

::seq The same key, so the shop recognises the second try
Phone | Shop | Bank
0: key = 8f3a...
0>1: pay 40, key 8f3a
1: key is new: write it down
1>2: take 40
2+>1: done
1: write the answer next to the key
1x>0: done
0>1: pay 40, key 8f3a || same key!
1: I know this key already
1+>0: done || the saved answer. The bank is not asked
::

The server writes one row for each key:

::tables One row per key
[idempotency_keys] key, user, state, answer
8f3a, 7, done, 201 + payment 581 !cool
b702, 7, working, (empty) !warm
::

> warn: One key for one wish, not for one try|If the phone makes a new key for the second try, everything was for nothing. And if you really want to buy the same thing again tomorrow, that is a new wish and needs a new key.

### Both tries at the same moment
Somebody presses twice, very quickly. Both requests look for the key, and both find nothing.

::seq First look, then write: a hole of some milliseconds
Request 1 | Table of keys | Request 2
0>1: is 8f3a there?
2>1: is 8f3a there?
1>0: no
1>2: no
0!: pays
2!: pays too
::

The cure: do not look first. **Write at once, and let the database decide.** You tell the database that each key may exist only once. Then only one of the two can write its row. The other one gets an error and knows: somebody was here before me.

::flow What the server does with a key
Request with a key:c@0,0 | Write the key:hl@1,0
Do the work:s@2,0 | Save the answer:ok@2,1
Is the work done?:s@1,1 | Send the saved answer:ok@1,2 | "Still working", 409:w@0,1
Request with a key > Write the key
Write the key > Do the work: worked, I am first
Do the work > Save the answer
Write the key => Is the work done?: exists already
Is the work done? +> Send the saved answer: yes
Is the work done? > "Still working", 409: no
::

This little pattern, "write first, the database lets only one win", comes back again and again: for the last seat in the cinema, for short links, for messages.

## Which calls need a key?
::stack Think of the damage
cols: Call | If it comes twice | What I do
{hot} Pay, order, send money | Somebody pays twice | A key, kept in the database
{warm} Send a chat message | The message stands there twice | The phone gives each message its own number
{good} Like a photo | Nothing, if there is one row per person and photo | No key needed
{good} Read something | Nothing | No key needed
::

How long do you keep the keys? Longer than anybody would try again. A day is usual.

## Two people change the same thing
This is the sister of the problem. Anna and Ben both open recipe 7. Both change something, both save. The second one would wipe out the first without knowing it. So the server gives a version number to each state, and asks for it when somebody saves.

::seq The second save is refused
Anna | Server | Ben
0>1: GET /recipes/7
1>0: the text, version 4
2>1: GET /recipes/7
1>2: the text, version 4
0>1: save, I had version 4
1+>0: 200, now version 5
2=>1: save, I had version 4
1=>2: 412: it has changed, look again
::

In HTTP the version travels as **ETag** in the answer and as `If-Match` in the request. The code 412 means: your condition is not true any more. This way of working is called **optimistic**: nobody is locked out, and only the rare clash gives extra work.

## The official words
| They say | It means |
| **Exponential backoff, jitter** | Wait longer each time, plus a little by chance |
| **Unique constraint** | The database itself refuses the second one |
| **Optimistic concurrency (ETag)** | Save only if nobody was quicker |

!! The client cannot know whether the request or only the answer got lost. So it will try again, and I must make that safe.
!! One key for each wish. The server writes the key first, with a rule that it may exist only once, and repeats get the saved answer.
!! Against overwriting I send a version number, and refuse the save if the version is old.

?? What does idempotent mean?
Doing it several times leaves the same state as doing it once.
?? Why must the key be made before the first try?
So that all tries of the same wish carry the same key.
?? Why is "first look for the key, then write it" not safe?
Two requests can look at the same moment, and both find nothing.
?? Is DELETE idempotent, although the second answer may be 404?
Yes. The state is the same afterwards: the thing is gone.
?? Anna and Ben save the same text at the same time. How do you stop one from wiping out the other?
Each save must name the version it began with. If that is not the newest any more, the server refuses.
