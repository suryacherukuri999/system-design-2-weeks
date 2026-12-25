title: Locks and isolation: two people at the same moment
sum: What goes wrong when two want the same row, the four levels of care, and three safe ways to sell the last ticket only once.
words: isolation levels read committed repeatable read serializable dirty read lost update phantom mvcc lock deadlock select for update optimistic locking pessimistic locking race condition
---
A database serves thousands of people at once. The safest way would be one after the other, but then everybody waits. So their work is mixed, and that is where strange things happen.

## The accident you must know
Ten lamps are in stock. Two people buy one lamp each. Eight should be left.

::seq The lost update: two were sold, only one is counted
Anna | Stock | Ben
0>1: how many?
1>0: 10
2>1: how many?
1>2: 10
0>1: set it to 9
2=>1: set it to 9 || overwrites the change of Anna
1!: 9, but it should be 8
::

This is a **lost update**. You have seen it before: it is the same hole as with the counter of the rate limiter. Between reading and writing, somebody else slipped in. When the result depends on who is a moment quicker, this is called a **race condition**.

## Three safe ways
### 1. One command that does it all
```sql
UPDATE products SET stock = stock - 1
WHERE  id = 7 AND stock > 0;
-- 1 row changed: you have it.   0 rows changed: sold out
```

The database does the sum itself, in one step. There is no gap. **Use this whenever you can.**

### 2. First lock, then think
"I want to look at this row, and nobody may touch it until I am finished."

::seq SELECT ... FOR UPDATE: Ben has to wait
Anna | Seat 12 | Ben
0=>1: SELECT ... FOR UPDATE
1>0: free, and locked for you
2>1: SELECT ... FOR UPDATE
wait 2: must wait
0>1: UPDATE to "Anna", COMMIT
1=>2: taken
::

This is called **pessimistic locking**: "somebody will surely disturb me". Good when many want the same thing.

### 3. First think, then check
The row carries a version number. The change works only if nobody was quicker.

::seq A version number instead of a lock
Anna | Seat 12 | Ben
0>1: read
1>0: free, version 3
2>1: read
1>2: free, version 3
0+>1: UPDATE ... WHERE version = 3
1+>0: 1 row changed || now it is version 4
2=>1: UPDATE ... WHERE version = 3
1=>2: 0 rows changed || too late, read again
::

This is **optimistic locking**: "it will probably go well". You know it from [day 3](safe-repeats.html) already. Good when two people rarely want the same thing.

::stack Which one?
cols: | Pessimistic | Optimistic
{plain} Idea | "Somebody will surely disturb me" | "It will probably go well"
{plain} Good when | Many want the same thing: the seats of a concert | Clashes are rare: editing a profile
{plain} Price | Waiting, and the danger that two wait for each other | Repeated work when there is a clash
::

## Two wait for each other
When people hold locks, this can happen: Anna has row A and wants B. Ben has row B and wants A.

::flow A deadlock: nobody can go on
Anna:c@0,0 | Row B:db@1,0
Row A:db@0,1 | Ben:c@1,1
Anna => Row B: waits for
Row B > Ben: held by
Ben => Row A: waits for
Row A > Anna: held by
::

The database notices the circle and stops one of them with an error. Your program tries again. To make it rare: **everybody takes the locks in the same order**, for example the smaller number first.

## Do readers disturb writers?
In old times yes. Today a database keeps **several versions** of a row. Whoever began to read earlier still sees the old one.

::seq A long report is not disturbed
Report | Database | Anna
0>1: balance of Anna?
1>0: 500
2>1: set it to 400, COMMIT || a new version
0>1: balance of Anna?
1+>0: 500 || the version from when the report began
::

This is called **MVCC** (many versions at the same time). The good result: reading never holds up the writing, and writing never holds up the reading.

## The four levels
You can tell the database how careful it shall be. This setting is the **isolation level**. More care means more waiting or more repeats.

::stack What can still happen?
cols: Level | You see things that never counted | The same row changes while you work | The rule breaks although each step was right
{hot} **Read uncommitted** | possible | possible | possible
{eth} **Read committed** (normal in PostgreSQL) | no | possible | possible
{tcp} **Repeatable read** (normal in MySQL) | no | no | possible
{good} **Serializable** | no | no | no
::

**Serializable** means: the result is as if all had worked one after the other. If the database cannot promise that, it stops one of them, and your program repeats it.

An example for the last column: at least one doctor must be on duty. Anna and Ben both look ("two are here"), and both go home at the same moment. Each one was right alone. Only "serializable" notices it.

> tip: What to say|"I do not rely on the level alone. For stock and seats I use one atomic UPDATE, or a version number." This is safer than remembering a table.

## The official words
| They say | It means |
| **Dirty read** | Seeing what may still be taken back |
| **Non repeatable read, phantom read** | The same row reads differently, or new rows appear |
| **Lost update, write skew** | One change disappears, or two good changes break a rule together |

!! Between "read" and "write" somebody else can slip in. So I use one atomic UPDATE, a lock, or a version number.
!! Many want the same thing: lock it. Clashes are rare: a version number.
!! Several versions of each row are kept, so readers and writers do not block each other.

?? What is a lost update?
Two people read the same number, both change it, and the second one overwrites the first.
?? Name three safe ways to sell the last ticket only once.
One UPDATE with a condition, a lock on the row (SELECT FOR UPDATE), or a version number that is checked when saving.
?? What is a deadlock, and how do you make it rare?
Two wait for each other in a circle. Everybody takes locks in the same order, and transactions stay short.
?? Why does a long report not stop the buyers?
The database keeps old versions of the rows. The report reads those.
?? Optimistic or pessimistic for editing your own profile?
Optimistic. Two people hardly ever change it at the same moment.
