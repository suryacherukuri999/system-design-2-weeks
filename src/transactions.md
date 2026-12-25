title: Transactions: all or nothing
sum: Several changes that only make sense together. What ACID promises, how a database keeps its word when the power fails, and what a transaction cannot do.
words: transaction acid atomicity consistency isolation durability commit rollback write ahead log wal crash recovery email outbox long transaction
---
Anna sends 100 dollars to Ben. For the database these are two changes: minus 100 here, plus 100 there. What if the power fails exactly in between?

::tables The crash in the middle: 100 dollars have vanished
[before: 700 in total] name, balance
Anna, 500
Ben, 200
op minus 100 is saved, then the power fails
[after: 600 in total] name, balance
Anna, 400 !hot
Ben, 200 !hot
::

100 dollars have disappeared. So the two changes must belong together: **both or none**. Such a package is a **transaction**.

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE name = 'Anna';
UPDATE accounts SET balance = balance + 100 WHERE name = 'Ben';
COMMIT;   -- only now does it count
```

::flow A transaction has only two possible ends
BEGIN:c@0,0 | Your changes:s@1,0 | COMMIT:ok@2,0 | All saved for good:ok@3,0
ROLLBACK:bad@2,1 | As if nothing had happened:x@3,1
BEGIN > Your changes
Your changes +> COMMIT: all fine
Your changes => ROLLBACK: error
COMMIT > All saved for good
ROLLBACK > As if nothing had happened
::

## The four promises: ACID
::stack ACID
cols: Letter | Promise | In our example
{app} **A**: atomicity | All or nothing | Never only the "minus 100"
{tcp} **C**: consistency | The rules stay true | A balance below 0 is refused, and the whole package with it
{ip} **I**: isolation | Others do not get in the way | Nobody sees the moment when the 100 are nowhere
{eth} **D**: durability | Saved is saved | After "done", not even a power cut loses it
::

"D" is the durability you know from [day 1](how-well.html). "I" is so important that it has [its own lesson](isolation.html).

## How can it keep its word when the power fails?
Changed pages lie in memory at first. Memory is empty after a power cut. The trick is a **log**: before the database says "done", it writes one short line at the end of a file, and forces it onto the disk.

::seq First the log, then the tables
App | Database, in memory | Log file | Table files
0>1: BEGIN, two UPDATEs
1: change the pages in memory
0>1: COMMIT
1=>2: "Anna 400, Ben 300, COMMIT" || forced onto the disk
2>1: it is on the disk
1+>0: done, it is safe
1~>3: later: the changed pages || when there is time
::

After a crash the database reads the log again. Is there a line with COMMIT? Then it repeats the changes. No COMMIT? Then it throws them away. The name of this log is **write-ahead log** (WAL). Remember it: tomorrow the same log is used to feed the copies of the database.

::cells After the crash: which transactions count?
row In the log: T1 start:cool, T1 change:cool, T2 start:warm, T1 COMMIT:ok, T2 change:warm, power fails:hot
brace 0-3: T1 has a COMMIT, repeat it
ptr 4: T2 has none: forget it
::

Why not simply write the pages at once? Adding one line at the end of a file is quick. Writing five pages in five places is slow.

## Keep them short
While a transaction is open, it holds on to its rows, and others must wait. So never do slow things inside it, such as calling the bank.

::lanes The row is locked only in the red time
x: 0, 1 s, 2 s, 3 s
lane One long one :: 0-3 locked while the card is charged:hot
lane Two short ones :: 0-0.6 reserve:hot; 0.6-2.4 charge the card, nothing locked:ok; 2.4-3 confirm:hot
::

"Reserve, charge the card, confirm": two short transactions, and the slow call stands in between with nothing locked.

## What a transaction cannot do
It protects only what lies **in this one database**. An email that has been sent does not come back:

::seq The order is gone, but the mail is out
App | Database | Mail service
0>1: BEGIN, save the order
0=>2: "Thank you for your order!"
2>0: sent
0>1: COMMIT
1=>0: error, everything undone
---! No order, but Anna got an email
::

Turn it around? First save, then send? Then the program can die in between, and nobody ever sends the mail. The good solution: write a note "please send this mail" into a table, **in the same transaction** as the order. A second program reads the notes and sends the mails. This is called the **outbox**. You will draw it on day 7.

::flow The outbox: the order and the wish are saved together
Order comes in:c@0,0 | Orders:db@1,0
Notes, send mail 51:hl@1,1 | Sender:w@2,1 | Mail service:x@3,1
Order comes in > Orders
Order comes in > Notes, send mail 51
zone One transaction@1,0,1,1
Notes, send mail 51 > Sender
Sender > Mail service
::

And if the data lies on **two** databases? Then one COMMIT is not enough. This is one of the hard topics, and it has its place on day 11 (sagas).

## Do I always need it?
::stack Where do I need the full promise?
cols: Needs it | Does not need it
{plain} Payments, transfers | Counting views
{plain} Stock of a product, seats | "Anna was here 5 minutes ago"
{plain} An order with its lines | Measurements, notes for the technicians
::

## The official words
| They say | It means |
| **Crash recovery** | After a power cut the notebook is read again |
| **Pessimistic, optimistic locking** | Lock first, or check at the end |

!! Changes that only make sense together go into one transaction: all or nothing.
!! The database writes a short line into its log before it says "done", so a saved thing survives a power cut.
!! I never call another company inside a transaction. I save a note in the same transaction and send it afterwards.

?? What do the letters of ACID stand for?
Atomicity (all or nothing), consistency (the rules stay true), isolation (others do not disturb), durability (saved is saved).
?? How does the database know after a crash what counts?
It reads the log. Everything with a COMMIT is repeated, the rest is thrown away.
?? Why should a transaction be short?
It holds rows, and others who want them must wait.
?? Why can the confirmation mail not be part of the transaction?
A sent mail cannot be taken back. So the wish to send it is saved in the same transaction, and sent later.
?? Name two things that need a transaction, and two that do not.
Need it: payments, the stock of a product. Do not need it: counting views, "was here 5 minutes ago".
