title: Tables, keys and joins
sum: How a database keeps facts without storing them twice, how tables point to each other, and how one question puts them together again.
words: relational database table row column schema primary key foreign key sql select join left join group by one to many many to many normalization
---
Why not simply write everything into a file?

::stack File or database?
cols: Problem | A file | A database
{plain} Two people change it at once | One change is lost | Both are kept, in order
{plain} Power cut while saving | File may be broken | Everything confirmed is safe
{plain} Find one of 50 million | Read everything | Found in a few steps (index)
{plain} Wrong data ("age: banana") | Accepted | Refused
{plain} Who may see what | All or nothing | Rules per user and table
::

A **relational database** keeps facts in **tables**. A table is about one kind of thing. Each **row** is one of them, each **column** is one property.

::tables One table: customers
[customers] id, name, city
1, Anna, Dallas
2, Ben, Austin
3, Cara, Dallas !cool
4, Dev, NULL
::

The column `id` is the **primary key**: a number that exists only once and never changes. `NULL` means "we do not know".

The plan of all tables, with their columns and keys, is called the **schema**.

## Do not store a fact twice
Here is the mistake that everybody makes first:

::tables Bad: the same facts again and again
[orders with everything inside] order, customer, city, total
101, Anna, Dallas, 30
102, Anna, Dallas, 50
103, Ben, Austin, 20
op Anna moves to Paris. Now every one of her rows must change, and if one is forgotten the data is wrong
::

The better way: two tables. An order only holds the **number** of the customer. A column that points to a row in another table is called a **foreign key**.

::tables Good: customer_id points to customers.id
[orders] id, customer_id, total
101, 1, 30 !cool
102, 1, 50 !cool
103, 2, 20 !warm
op customer_id 1 means: look at row 1 over there
[customers] id, name, city
1, Anna, Dallas !cool
2, Ben, Austin !warm
3, Cara, Dallas
::

If Anna moves, one single row changes. Cutting tables like this, so that each fact stands only once, is called **normalization**. And the database can even refuse an order for a customer who does not exist.

## Asking questions: SQL
You say **what** you want, not how to find it. Four words are enough for most questions:

```sql
SELECT name, city          -- which columns
FROM   customers           -- which table
WHERE  city = 'Dallas'     -- which rows
ORDER  BY name;            -- in which order
```

And `JOIN` puts the two tables together again, along the key:

```sql
SELECT c.name, o.id, o.total
FROM   orders o
JOIN   customers c ON c.id = o.customer_id;
```

::tables The result: each order finds its customer
[result] name, order, total
Anna, 101, 30 !cool
Anna, 102, 50 !cool
Ben, 103, 20 !warm
::

Cara has no order, so she is not in the list. If you want her too, you write `LEFT JOIN`: keep everybody on the left side, also those without a partner.

`GROUP BY` makes piles, and each pile becomes one row:

::tables How much did each customer spend?
[orders] customer_id, total
1, 30 !cool
1, 50 !cool
2, 20 !warm
op GROUP BY customer_id
[result] customer_id, orders, spent
1, 2, 80 !cool
2, 1, 20 !warm
::

## How things belong together
::stack How things belong together
cols: Link | Example | Where the key goes
{tcp} **One to one** | A person and a passport | In either table, and it must be unique
{ip} **One to many** | A customer and many orders | In the "many" table: orders.customer_id
{app} **Many to many** | Students and courses | In a third table between them
::

The third kind is the one that people forget. A student has many courses, and a course has many students. Neither table can hold the key. So a small table stands in between, with one row for each pair:

::tables Many to many: the table in the middle holds the pairs
[students] id, name
1, Anna !cool
2, Ben !warm
op joined by
[takes] student_id, course_id
1, 10 !cool
1, 20 !cool
2, 10 !warm
op points to
[courses] id, title
10, Maths
20, Music
::

Likes, followers, members of a group, tags: all of them are such a table with pairs. Watch for them in the interview.

## What does a join cost?
With the right [index](indexes.html) (two lessons from now) a join of a few rows takes about a millisecond. Two things to keep in mind:
- A join over **millions** of rows is slow. Then people keep a finished result, or a copy.
- A join over **two machines** is very slow. That is why joins become a problem when the data is cut into shards, tomorrow.

!! Each fact is stored once, and other tables point to it with its key.
!! Many to many always needs a table in the middle, with one row for each pair.
!! SQL says what I want. The database decides how to find it.

?? What is the difference between a primary key and a foreign key?
The primary key names a row and exists only once. A foreign key points to the primary key of a row in another table.
?? Why is it bad to write the city of the customer into every order?
When the customer moves, many rows must change. If one is forgotten, the data contradicts itself.
?? What is the difference between JOIN and LEFT JOIN?
JOIN keeps only rows that have a partner. LEFT JOIN also keeps the rows on the left side that have none.
?? Users can follow each other. Which table do you need?
A table in the middle with two columns: who follows, and whom.
?? Why does an order not simply hold the name of the customer as its key?
Names change and are not unique. A number never changes and exists only once.
