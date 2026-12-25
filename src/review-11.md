title: Day 11 out loud
sum: Twenty minutes without reading: one seat for one person, the rush, the way back of a saga, and books in which every cent has two sides.
words: review day 11 self test recall quiz speaking practice official words vocabulary
speak: 10
---
Today everything was about being right: right although two people press at once, right although a server dies, right although no answer comes. Say it in your own words now.

## The day in one line
::flow Two sentences for each box
Check inside the UPDATE:hl@0,0 | Hold with an end:cache@1,0 | Waiting room:s@2,0
Books with two sides:db@0,1 | Same key again:ok@1,1 | Saga:w@2,1
Check inside the UPDATE > Hold with an end
Hold with an end > Waiting room
Waiting room > Saga
Saga > Same key again
Same key again > Books with two sides
::

## Say it out loud (9 minutes)
::stack Five small talks
cols: Explain this | Time | These words must be in it
{hot} Why two people cannot get seat A5 | 2 min | gap, UPDATE, free, 1 row, 0 rows, unique rule
{ip} A million people at ten o'clock | 2 min | CDN, number, inside, minutes, pass
{tcp} Hold, reserve, sell, take | 1 min | easy to take back, last, let it go
{eth} A trip over three companies | 2 min | promise, locks, opposite step, leader, notes
{good} The ledger | 2 min | movement, two sides, zero, cents, every night
::

## Put it in order
A hotel room is booked. These six steps are mixed up. Which order is right?

::cells Six steps, in the wrong order
row Mixed: send the email, take the money, hold the room
row up: check the dates, mark as booked, reserve the money
note: easy to take back comes first, impossible comes last
::

## Quick sums
::stack Without a calculator
cols: The question | Your answer?
{plain} 20,000 people may be inside, each stays 4 minutes. How many come in per minute? | ?
{plain} 2 million phones ask every 10 seconds. How many requests per second? | ?
{plain} 5,000 per second can be done, 7,000 come. How long does a new visitor wait after one minute? | ?
{plain} Anna pays 50 dollars, the fee is 2. Which three entries? | ?
::

## The words they use
Interviewers use the official names. Cover the simple words with your hand, and explain each name yourself.

::stack The words of day 11
cols: They say | In simple words
{plain} **Double booking, overbooking** | One seat sold twice by accident, or a few too many on purpose
{plain} **Unique constraint** | The rule in the table: this pair only once
{plain} **Reservation, hold** | The seat is yours for some minutes, while you pay
{plain} **Flash sale, waiting room** | A sale that everybody waits for, and the room in front of it
{plain} **Autoscaling** | New servers start by themselves, too late for a rush
{plain} **Distributed transaction** | All or nothing over several databases
{plain} **Two-phase commit** | First all promise, then all do it
{plain} **Saga, compensation** | Step by step, and a new step that balances an old one
{plain} **Ledger, double-entry** | The list of all movements, each one written twice
{plain} **Reconciliation** | Comparing your books with those of the bank
::

## If something was missing
::stack Read only this again
cols: You got stuck at | Read again
{plain} 0 rows, nights, hold with an end | [Double booking](one-seat.html)
{plain} Waiting room, ten heaps | [The rush](the-rush.html)
{plain} The order of holding and paying | [Solution: Ticketmaster](solve-tickets.html)
{plain} Promise, opposite step, leader | [Sagas](sagas.html)
{plain} Reserve, entries, cents | [The ledger](ledger.html)
{plain} Webhook, compare every night | [Payment system](design-payment.html)
::

**The right order:** check the dates, hold the room, reserve the money, mark as booked, take the money, send the email.

**The sums:** 5,000 per minute. 200,000 per second, and the CDN answers them. 2,000 × 60 = 120,000 are waiting, 120,000 / 5,000 = 24 seconds. Minus 50, plus 48, plus 2.

!! The check is part of the UPDATE, and the database tells me who has won.
!! Every hold has an end. So after a crash things become free by themselves.
!! Silence is not a "no". I ask again with the same key.

?? Two servers ask at the same time "is A5 free?". Who may decide?
The database, with one conditional UPDATE. Both servers must go through it.
?? What does the waiting room do that a rate limit does not?
A rate limit stops one visitor who asks too often. The waiting room decides how many honest visitors are inside at once.
?? What is wrong with a normal lock while Anna is paying?
Paying takes minutes, and all others would have to wait. So: a held state with an end time.
?? What is the weak point of two-phase commit?
If the leader dies, those who have promised stand there with their locks and wait.
?? What does an opposite step do after a payment?
It pays the money back. Both lines stay in the books.
?? Why are the entries of a payment always zero together?
What one account loses, another one gets. If the sum is not zero, something is wrong, and you see it at once.
?? When do you say "failed" to the buyer?
Only if the payment company has said no. After silence it is "not clear yet".
?? From day 10: 250,000 positions per second. Where do they go, and why?
Into memory. Only the newest one counts, and after four seconds it is worthless.
?? From day 6: what is a hot key, and what helps?
One key that everybody wants. Several copies of it, or a small copy inside each app server.
