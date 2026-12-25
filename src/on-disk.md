title: B-tree and LSM tree: how the data lies on the disk
sum: Two questions decide what a database is good at. Does it change things in place, or only write new ones? And does it keep rows together, or columns?
words: storage engine b-tree lsm tree memtable sstable compaction tombstone row store column store oltp olap analytics warehouse
---
Why is one database so quick at writing, and another so good at finding single rows? Why does a report over a billion rows take one second here and an hour there? The answer lies in how the data is placed on the disk.

Remember one thing: a disk likes **one long line**. It does not like to jump around.

## Question 1: change in place, or only add?
### The B-tree changes in place
You know it from [the lesson before](indexes.html). To change a row, the database finds its page, changes it in memory, and later writes the whole page back to the same place.

::flow 100 bytes changed, and a whole page of 8 KB is written
Change 100 bytes:c@0,0 | Log:q@1,0
Page 812 in memory:cache@1,1 | Page 812 on the disk:st@2,1
Change 100 bytes > Log: 1. at once
Change 100 bytes > Page 812 in memory: 1. at once
Page 812 in memory => Page 812 on the disk: 2. later, all 8 KB
::

(The **log** is a simple list of all changes. It is written first, so that nothing is lost when the power fails. More in [the next lesson](transactions.html).)

### The LSM tree only adds
The idea: **never change a file. Write new ones, and tidy up later.**

::flow A write in an LSM tree
Write:c@0,0 | Log:q@1,0
Sorted list in memory:hl@0,1 | New sorted file:st@1,1 | Larger sorted file:st@2,1
Write > Log: for a crash
Write > Sorted list in memory
Sorted list in memory > New sorted file: when full
New sorted file ~> Larger sorted file: merge
::

1. The new value goes into the log and into a sorted list in memory. Done! That is why writing is so quick.
2. When the list is full, it is written to the disk in one go, as a new sorted file.
3. In the background, several files are joined into one larger file, and old values are thrown away. This is called **compaction**.

::tables Tidying up: the newest value wins
[old file] name, city
anna, Dallas !dim
ben, Austin
cara, Dallas !dim
op plus
[newer file] name, city
anna, Paris !ok
cara, deleted !hot
dev, Boston
op becomes
[new file] name, city
anna, Paris !ok
ben, Austin
dev, Boston
::

Reading is a little more work, because the value can be in memory or in any of the files. So the database looks from new to old:

::flow Where is Anna?
Where is Anna?:c@0,0 | In memory?:hl@1,0
Newest file?:st@1,1
Older file?:st@1,2
Found:ok@2,1
Where is Anna? > In memory?
In memory? > Newest file?: no
Newest file? > Older file?: no
In memory? +> Found: yes
Newest file? +> Found: yes
Older file? +> Found: yes
::

And a small helper, the **Bloom filter**, says for each file at once: "Surely not in here, skip it." (How it does that comes on day 12.)

::stack B-tree or LSM tree?
cols: | B-tree | LSM tree
{plain} Writing | Slower, many places | Very quick, one line after another
{plain} Reading one row | Quick, always 3 to 4 pages | A little slower, several files
{plain} Reading a range | Very good | Good, but several files must be merged
{plain} Surprise | Many random writes slow it down | The tidying can slow everything down for a while
{good} Used in | PostgreSQL, MySQL | Cassandra, RocksDB, HBase
::

> tip: The sentence for the interview|"We have very many writes and simple reads, so I take a database with an LSM tree, such as Cassandra." For a shop you say: "Mostly reading, many different questions, so a B-tree, for example PostgreSQL."

## Question 2: rows together, or columns together?
The same small table, written on the disk in two ways:

::cells Row store: one order after the other
row Disk: 101:cool, Dallas:cool, 30:cool, 102:warm, Dallas:warm, 50:warm, 103:ok, Austin:ok, 20:ok
brace 0-2: order 101
brace 3-5: order 102
brace 6-8: order 103
::

::cells Column store: one column after the other
row Disk: 101:cool, 102:cool, 103:cool, Dallas:warm, Dallas:warm, Austin:warm, 30:ok, 50:ok, 20:ok
brace 0-2: all ids
brace 3-5: all cities
brace 6-8: all totals
::

"Show order 102": the row store reads one place, the column store three. "The average of all totals": the row store must read **everything**, the column store only the last part.

::bars The average of one column, in a table with 20 columns and 100 GB
Row store | reads 100 GB | 100 | hot
Column store | reads 5 GB | 5 | good
Column store, compressed | reads about 1 GB | 1 | good
::

And because equal things stand side by side in a column, they can be written very short: "Dallas, 5,000 times".

## Daily work and reports: two systems
::stack Two kinds of work
cols: | Daily work | Reports
{plain} Question | "Order 102, please" | "Sales per month and city since 2022"
{plain} Reads | A few rows, all columns | Millions of rows, few columns
{plain} Writes | One row at a time, all day | Large loads
{plain} Storage | Rows | Columns
{good} Used | PostgreSQL, MySQL | ClickHouse, BigQuery, Snowflake
::

In books the left side is called **OLTP**, the right side **OLAP**. A heavy report on the shop database would slow down every customer. So each change is copied into a second system that is made for reports:

::flow From the shop to the reports
Shop app:s@0,0 | Shop database:db@1,0 | Stream of changes:q@2,0
Reports:ok@1,1 | Report database:db@2,1
Shop app <> Shop database: rows
Shop database > Stream of changes: each change
Stream of changes > Report database
Report database > Reports: columns
::

Such a second database for reports is called a **data warehouse**.

## The official words
| They say | It means |
| **WAL (write ahead log)** | The notebook that is written first |
| **Memtable, SSTable** | The sorted list in memory, and the sorted file on the disk |
| **Compaction, tombstone** | Merging files, and a note "deleted" |

!! A B-tree changes pages in place and is good at reading. An LSM tree only adds, is good at writing, and tidies up later.
!! For reports I take a column store. It reads only the columns it needs, and they pack very well.
!! I never run heavy reports on the database of the shop. The changes flow into a second system.

?? Why is writing so quick in an LSM tree?
The value is only added to a log and put into a list in memory. Sorting and tidying happen later.
?? What is compaction?
Several sorted files are joined into one. The newest value of each key stays, old ones disappear.
?? Which kind for a shop, which for billions of measurements per day?
Shop: B-tree, many different questions. Measurements: LSM tree, endless writes.
?? Why is a column store bad for "show me order 102"?
The parts of one row lie in many different places.
?? Why does the shop get a second database for reports?
A heavy report would slow down all customers. And columns are the better form for reports.
