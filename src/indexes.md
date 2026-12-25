title: Indexes: one row out of a billion
sum: A sorted list with pointers, built as a wide and flat tree. It turns seconds into milliseconds, and it has a price.
words: index b-tree b+ tree binary search composite index leftmost covering index range scan explain full table scan write cost selectivity
---
At the back of a cookbook there is a list: "Apple cake, page 112". Without it you turn every page. A database **index** is exactly that: the values of a column in **sorted** order, each with the place of its row.

::tables The index is a second, sorted list
[index on name] name, place
Anna, 3 !ok
Ben, 1
Cara, 4
Dev, 2
op "Anna is at place 3"
[customers, in any order] place, name, city
1, Ben, Austin
2, Dev, NULL
3, Anna, Dallas !ok
4, Cara, Dallas
::

Without an index the database must read the whole table. This is called a **full table scan**. The disk is read in **pages** of about 8 KB, so we count pages:

::bars Finding one customer among 1 million: pages to read
scale: log
Without an index | 25,000 pages | 25000 | hot
With an index | 4 pages | 4 | good
::

## Why a tree?
In a sorted list you look into the middle, throw one half away, and go on. For a billion names that needs 30 looks. On a disk, 30 looks are slow. So the index is built like signposts at a crossing: one page holds not one sign but **hundreds**.

::tree Looking for 42: follow the signs down
[30, 60]*
  [15]
    [3, 9]
    [15, 22]
  [42, 50]*
    [30, 38]
    [42, 47]*
    [50, 55]
  [80]
    [60, 71]
    [80, 95]
leaves linked
::

1. The top page: 42 lies between 30 and 60, so take the middle way.
2. The next page: 42 is not below 42, but below 50. The middle way again.
3. The page at the bottom (a **leaf**) knows the place of row 42.

This is a **B-tree** (exactly: a B+ tree). In the drawing each page holds two values. In real life about 300 fit on one page. Look what that does:

::bars How many rows fit into a tree of this height?
scale: log
1 level | 300 | 300
2 levels | 90,000 | 90000
3 levels | 27 million | 27000000 | good
4 levels | 8.1 billion | 8100000000 | good
::

Even with a billion rows it is only 4 pages deep, and the upper ones are always in memory. So one row out of a billion costs one or two real reads from the disk.

## From here to there
The leaves are linked with each other. "All prices between 38 and 55": go down once, then walk to the right.

::cells A range: go down once, then walk
row Leaves: 30:dim, 38:ok, 42:ok, 47:ok, 50:ok, 55:ok, 60:dim, 71:dim
ptr 1: the tree leads here
brace 1-5: just keep reading until 55
::

The same helps with sorting: "the newest 20" are simply the last 20 leaves.

## An index on two columns
The most useful trick for interviews. Its name is **composite index**. An index on **(user, time)** is sorted first by user, and inside each user by time. Like a phone book: first the family name, then the first name.

::tables Sorted by user, then by time
[index (user_id, created)] user_id, created, photo
7, 09:12, 38
7, 14:40, 44
7, 18:05, 51 !ok
8, 10:30, 40
8, 17:55, 50
::

"The newest photos of Anna (7)": jump to the end of block 7 and walk backwards. No sorting, no reading of strangers.

::stack Which questions can use the index (user, time)?
cols: Question | Does it help? | Why
{good} photos of user 7 | Yes | They stand side by side
{good} photos of user 7, newest first | Yes, perfect | They are already sorted
{hot} all photos since 18:00 | No | Times are spread over all users
::

It works only **from the left**. So: first the column that you compare with `=`, then the one for the range or the sorting.

And if the index already holds every column that you ask for, the table itself is not read at all. This is a **covering index**.

## The price
::flow One new photo, four writes
New photo:c@0,1 | Table photos:db@1,0
Index on id:s@1,1
Index on user, time:s@1,2
Index on place:s@2,1

New photo > Table photos
New photo > Index on id
New photo > Index on user, time
New photo > Index on place
::

Each index must be changed with every new row, and it needs room on the disk and in memory. So: as many as you need, as few as possible.

## When an index does not help
- **Nearly everything fits.** `status = 'paid'` is true for 9 of 10 rows. Then reading the whole table is quicker.
- **The column is hidden in a sum.** `year(created) = 2026` cannot use an index on `created`. Write "from 1 January 2026 until ..." instead.
- **The beginning is not known.** `name LIKE '%son'` does not help, just as a phone book does not help you to find all names that end with "son".

With the command `EXPLAIN` the database tells you how it will search. If you read "Seq Scan", it reads the whole table.

::stack The same question, without and with an index
cols: | Whole table | With index
{plain} Pages read (5 million orders) | about 50,000 | about 5
{plain} Time | about a second | about a millisecond
{good} In the interview, say | "This is slow, because it reads everything" | "Each question here has its index"
::

## The official words
| They say | It means |
| **Composite index, leftmost prefix** | Over several columns. It helps from the left only |
| **Selectivity** | How few rows a value leaves. Few is good |

!! An index is a wide, flat tree. Any row out of a billion is about four pages away.
!! For "the newest photos of one user" I take an index on (user, time): first the column with equals, then the one for sorting.
!! Each index makes reading quicker and writing slower, so I add them only for real questions.

?? Why is a B-tree better on a disk than halving a sorted list?
One page holds hundreds of signs, so it needs about 4 reads and not 30.
?? The index is on (user, time). Does it help with "all photos since 18:00"?
No. It is sorted by user first, so these photos are spread everywhere.
?? Why not put an index on every column?
Every write must change all of them, and they need space.
?? You have an index on `status`, but the database reads the whole table. Why?
Probably most rows have the same status. Then reading everything is quicker.
?? Which index do you need for "the newest 20 messages of chat 42"?
One on (chat, time).
