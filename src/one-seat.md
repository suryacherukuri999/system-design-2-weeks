title: Double booking: one seat, two people
sum: Both look, both see "free", both press. How only one of them can win, and how a seat is held while somebody looks for a credit card.
words: double booking race condition unique constraint conditional update reservation hold expiry skip locked overbooking seats hotel nights airbnb calendar
---
Cinema, Friday evening, seat A5. Anna and Ben sit at home, each with a phone. Both see that A5 is free. Both press "buy" in the same second.

::seq Both did everything right, and still it is wrong
Anna | Server 1 | Database | Server 2 | Ben
0>1: A5, please
4>3: A5, please
1>2: is it free?
3>2: is it free?
2>1: yes
2>3: yes
1=>2: A5 for Anna
3=>2: A5 for Ben
::

This is the famous **double booking**. Between **looking** and **writing** lies a small gap, and in this gap the world can change. You know it from day 4: a race condition. Looking a second time does not help, because after the second look there is a gap again.

So looking and writing must be **one step**. And only one place can do that for both servers: the database, because both must go through it.

## Way 1: write only if it is still free
Put the question **into** the command:

::note One step that cannot go wrong
UPDATE seats SET state = 'held', person = 'Anna' || take it
WHERE show = 7 AND seat = 'A5' || this one seat
AND state = 'free' || but only if it is still free
::

The database works on one row for one person at a time. Then it says how many rows it has changed, and this number is the answer:

::cells How many rows were changed?
row Anna: 1 row:ok, she has it:ok
row Ben: 0 rows:hot, somebody was quicker:hot
note: Ben gets a friendly "just gone" and a new plan of the seats
::

## Way 2: a rule in the table
Tell the database once: this pair may exist only once. Such a rule is called a **unique constraint**.

```sql
CREATE TABLE tickets (
  show    INT,
  seat    TEXT,
  person  TEXT,
  UNIQUE (show, seat)
);
```

Now a second ticket for A5 is **impossible**, even if a programmer makes a mistake next year. Take both ways together: the UPDATE does the daily work, and the rule is the last wall.

### And with nights?
A flat by the lake. Anna books from the 3rd to the 6th, Ben from the 5th to the 8th. The beginning is different, the end is different, so the rule sees no problem. But both want the night of the 5th. The cure: one row for **each night**.

::cells One row for each night, and the rule works again
row Night: 3, 4, 5, 6, 7
row Anna: x:ok, x:ok, x:hot, :gap, :gap
row Ben: :gap, :gap, x:hot, x:cool, x:cool
note: The day of leaving is not a night. Only the 5th collides, and that is enough
::

So a hotel, a doctor and a hired car are the same question as a cinema. You only have to find out what the "seat" is.

## Four friends, four seats
They want four seats together, or none. So all four changes go into **one transaction** (day 4). Then count:

::cells Only four of four counts
row Seats: 11:ok, 12:ok, 13:hot, 14:ok
row Changed rows: 1, 1, 0:hot, 1
note: Three were changed, not four. So take everything back
::

One more detail that interviewers like: always take the seats in the **same order**, the smallest number first. Then two groups can never wait for each other in a circle.

## "Any good seat will do"
At a busy concert everybody presses the same best seats, and most of them hear "just gone", again and again. A better button says: **give me the best free ones**. Then the server chooses. And several servers can choose at the same time without disturbing each other:

```sql
SELECT seat FROM seats
WHERE  show = 7 AND state = 'free'
ORDER BY quality DESC LIMIT 1   -- the best one first
FOR UPDATE SKIP LOCKED;
```

::cells SKIP LOCKED: do not wait, take the next one
row Seat: A1:dim, A2:warm, A3:warm, A4:ok, A5
row Now: sold:dim, server 1 has it:warm, server 2 has it:warm, server 3 takes it:ok, free
note: Without these two words server 3 would stand and wait behind the others
::

## Paying takes time
Between "I want this one" and "it is paid" lie some minutes. Keep a lock for so long? No, everybody would wait. Let Ben pay as well and then tell him that it is gone? Even worse.

So there is a third state between free and sold: **held**, with an end.

::flow The life of a seat
free:ok@0,0 | held:cache@1,0 | sold:hl@2,0
free > held: chosen
held > sold: paid
held ~> free: 10 minutes over
::

::note The clever part is the last line
UPDATE seats SET state = 'held', person = 'Anna', until = 10:15 || hold it for ten minutes
WHERE show = 7 AND seat = 'A5' AND (state = 'free' || it is free
OR (state = 'held' AND until < now())) || or the time of the other one is over
::

A hold that has run out **counts as free**. So nobody has to clean up in time. If Anna closes the page and goes to bed, the seat comes back by itself.

### The money comes one minute too late
::lanes At 10:15 the hold of Anna is over
x: 10:05, 10:10, 10:15, 10:20, 10:25
lane Anna :: 0-2 held for her:warm; 2.2-2.9 her money arrives:hot
lane Ben :: 2-4 now held for him:ok
mark 2: over
::

So check again at the very end: "is it still held **by Anna**?" If 0 rows change, she has lost the seat. Then she must not pay. The best way: first only **reserve** the money on her card, and take it when the seat is really hers. You will see later today how that works.

## Where do you keep the hold?
::stack Two places
cols: | In the database | In Redis, with an end time
{plain} Is it exact? | Always | Nearly always. If Redis falls over, some holds are lost
{plain} How many? | Some thousand per second | 100,000 per second
{good} Good for | Cinemas, hotels, most shops | A very large rush. And the database still checks at the end
::

> tip: Ask this first|"Strictly never twice, or is a controlled few too many allowed?" Airlines sell a few more tickets than seats (**overbooking**), because some people never come. For a concert the answer is: never.

## The official words
| They say | It means |
| **Pessimistic lock (SELECT FOR UPDATE)** | Lock the row first |
| **Optimistic concurrency control** | Save only if the version is still the same |
| **Reservation with a TTL** | Kept for ten minutes, then free again |

!! I never check and then write. The check is part of the UPDATE, and the number of changed rows is the answer.
!! A held seat has an end time, and a hold that has run out counts as free. So nobody has to clean up.
!! A unique rule in the table is the last wall, whatever happens in the program.

?? Why does a second look not help?
After every look there is again a small gap, and in it somebody else can be quicker.
?? The UPDATE says "0 rows changed". What does this mean?
Somebody was quicker. Show the newest plan and offer other seats.
?? How do you stop two bookings that overlap by one night?
One row for each night, and a unique rule on flat and night.
?? Anna chooses a seat and closes the page. Who sets it free?
Nobody has to. After ten minutes the hold counts as free.
?? The money arrives after the hold has run out. What now?
Check if the seat is still held by Anna. If not, let the reserved money go, or pay it back.
