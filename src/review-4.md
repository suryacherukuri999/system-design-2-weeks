title: Day 4 out loud
sum: Twenty minutes without reading: tables, indexes, transactions and the choice of a database, in your own words.
words: review day 4 self test recall quiz speaking practice official words vocabulary
speak: 9
---
Page closed, mouth open. The database is the part they ask about most, so say these sentences really aloud.

## The day in one line
::flow From the wish to the disk: two sentences for each box
Screens and questions:s@0,0 | Tables and keys:db@1,0 | Indexes:hl@2,0
Which database?:s@0,1 | Two at once:s@1,1 | Transactions:s@2,1
Screens and questions > Tables and keys
Tables and keys > Indexes
Indexes > Transactions
Transactions > Two at once
Two at once > Which database?
::

## Say it out loud (8 minutes)
::stack Five small talks
cols: Explain this | Time | These words must be in it
{tcp} The tables of a photo app | 2 min | users, photos, likes, follows, pairs, unique, counter
{ip} How an index finds one row out of a billion | 1 min | sorted, tree, 300 signs, 4 pages, price for writing
{app} What happens when the power fails in the middle of a payment | 1 min | log, COMMIT, repeat, throw away
{eth} The last ticket, two buyers | 2 min | lost update, one UPDATE, lock, version number
{good} Short links | 2 min | 7 signs, dice, primary key, cache, 302, queue
::

## Which index?
::stack Say the columns in the right order
cols: The question | Index on ...?
{plain} The newest 20 messages of chat 42 | ?
{plain} All orders of customer 7, the highest total first | ?
{plain} Did user 8 like photo 51? | ?
{plain} Who follows Anna? (The pairs are sorted by "who") | ?
::

## Which database?
::stack One word, one reason
cols: The data | Your choice?
{plain} Bank accounts and bookings | ?
{plain} Logins that end after 30 minutes | ?
{plain} 200,000 measurements per second from machines | ?
{plain} Products of a shop: shoes, phones, sofas, all with other fields | ?
{plain} "Sales per month and city since 2022" | ?
::

## The words they use
Interviewers use the official names. Cover the simple words with your hand, and explain each name yourself.

::stack The words of day 4
cols: They say | In simple words
{plain} **Schema** | The plan of all tables, columns and keys
{plain} **Normalization, denormalization** | Each fact only once, or a copy on purpose
{plain} **Full table scan** | Reading everything, because no index helps
{plain} **Composite index, covering index** | Sorted by two columns, and one that holds the whole answer
{plain} **B-tree, LSM tree** | Good for reading, and good for endless writes
{plain} **ACID** | All or nothing, rules kept, no disturbing, saved is saved
{plain} **Race condition, lost update** | Who is quicker decides, and one change is gone
{plain} **Deadlock** | Two wait for each other in a circle
{plain} **Base62, collision** | Numbers written with 62 signs, and the same code twice
::

## If something was missing
::stack Read only this again
cols: You got stuck at | Read again
{plain} Keys, joins, pairs | [Tables](tables.html)
{plain} Counters and copies | [The data model](data-model.html)
{plain} Which column first? | [Indexes](indexes.html)
{plain} B-tree or LSM, rows or columns | [On the disk](on-disk.html)
{plain} ACID, log | [Transactions](transactions.html)
{plain} Locks, versions, deadlock | [Locks and isolation](isolation.html)
{plain} The families | [SQL or NoSQL?](sql-or-nosql.html)
::

**The indexes:** (chat, time). (customer, total). (photo, user), and it is unique. A second index on (whom, who), because the first one is sorted the wrong way round.

**The databases:** SQL, transactions. Key-value (Redis), quick and with an end time. Wide column (LSM tree), endless writes. Document, or SQL with a free field. A column store for reports.

!! First the questions of the app, then the tables, then one index for each question that is asked often.
!! Between reading and writing somebody can slip in. One atomic step closes the hole.
!! I say why I take a database before I say its name.

?? Why is an index on (user, time) useless for "everything since 18:00"?
It is sorted by user first. The times are spread over all users.
?? What do you do when a fact is read 10,000 times more often than it changes?
Copy it to where it is read, and keep one original.
?? What does the write-ahead log do?
Every change is written there first. After a crash everything with a COMMIT is repeated.
?? Which kind of storage is good for endless writes?
The LSM tree: it only adds, and tidies up later.
?? What are optimistic and pessimistic locking?
Optimistic: no lock, check a version number at the end. Pessimistic: lock first, then work.
?? Why does a payment not go into the same transaction as a call to the bank?
The call is slow and holds the rows, and a call cannot be taken back.
?? How large is 62 to the power of 7, roughly?
3.5 trillion.
?? Why 302 and not 301 for short links?
With 301 the browser remembers the target and never asks again, so clicks are not counted.
?? From day 3: how is a payment made safe to repeat?
One key for each wish, written first with a unique rule. A repeat gets the saved answer.
?? From day 2: DNS or load balancer: who reacts quicker when a server dies?
The load balancer, within seconds. DNS answers stay in many memories for minutes.
