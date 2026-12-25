title: SQL or NoSQL?
sum: Five families of databases, one picture for each, the honest differences, and four questions that lead you to the right one.
words: sql or nosql sql vs nosql key value document wide column graph relational choose database mongodb cassandra dynamodb redis neo4j time series
---
"SQL or NoSQL?" comes in every second interview. The wrong answer is a product name. The right answer begins with: "What does the app ask, and how often?"

::stack The real difference
cols: | SQL | NoSQL
{plain} Data lies | Each fact once, in many tables | Everything for one question, together
{plain} You start with | The things | The questions
{plain} Joins | Yes | Mostly not. You store copies instead
{plain} Shape of the data | Fixed, checked by the database | Free, checked by your program
{plain} Growing | First a bigger machine, then it gets hard | More machines from the start
{plain} Transactions | Over many rows and tables | Often only inside one item
::

"NoSQL" is not one thing. It is four families, and each is very good at one job.

## Key-value: a name, and one thing behind it
::tables Like a cloakroom: a number, and your coat
[store] key, value
session:81f3, user 7 until 18:30 !cool
cart:7, 1 lamp + 2 pens
views:photo:12, 2413902
::

Quickest of all, but you can only ask by the exact name. Good for logins, carts, counters. Products: Redis, DynamoDB.

## Document: one thing with everything in it
::note One recipe, with everything the page needs
{ "id": 7, "title": "Tomato soup", || the key
  "steps": ["cut", "cook", "eat"], || a list, right inside
  "ingredients": [{"what": "tomatoes", "grams": 500}] } || things in things. The next recipe may look different
::

One read, and the whole page is there, without a join. Good when things look very different from each other, and are read as a whole. Product: MongoDB. Put inside what belongs only to this one thing. Things that many share, or that grow without end, stay outside.

## Wide column: endless writes, sorted inside a group
You choose two things: which **group** a row belongs to, and how rows are **sorted** inside it. A whole group lies on one machine.

::tables All messages of one chat lie together, newest first
[chat 42, on machine B] time, from, text
18:05, Anna, Coming? !ok
18:03, Ben, Hello !ok
18:02, Anna, Hi!
[chat 43, on machine D] time, from, text
09:12, Dev, Morning
09:10, Cara, Good day
::

"The newest 50 messages of chat 42" is one single quick read, even with a trillion messages in the world. But the question "What did Anna write everywhere?" does not work here. For that you store each message a second time, in another table:

::flow One message is written twice, on purpose
New message:c@0,0 | messages_by_chat:db@1,0 | What was said in chat 42?:ok@2,0
messages_by_person:db@1,1 | What did Anna write?:ok@2,1
New message > messages_by_chat
New message > messages_by_person
messages_by_chat > What was said in chat 42?
messages_by_person > What did Anna write?
::

So here you begin with the questions, and build one table for each question. Products: Cassandra, DynamoDB.

## Graph: following connections
::flow Whom could Anna know? Friends of friends
Anna:hl@0,0 | Ben:s@1,0 | Cara:ok@2,0
Dev:s@1,1 | Eve:ok@2,1
Anna <> Ben: friend
Ben <> Cara: friend
Anna <> Dev: friend
Dev <> Eve: friend
::

"Friends of friends of friends" is a hard question for tables and an easy one for a **graph database** such as Neo4j. In interviews it is rarely needed: a table with pairs is enough for "whom do I follow".

(And there are specialists: search engines for words, on day 12, and **time series databases** for measurements that come every second.)

## How to choose
::flow Four questions, from top to bottom
Rules, joins, money?:hl@0,0 | SQL:ok@1,0
Only get by key, very quick?:s@0,1 | Key-value:ok@1,1
One thing of any shape, read as a whole?:s@0,2 | Document:ok@1,2
Endless writes, known questions?:s@0,3 | Wide column:ok@1,3 | Not sure? SQL:ok@0,4
Rules, joins, money? +> SQL: yes
Rules, joins, money? > Only get by key, very quick?: no
Only get by key, very quick? +> Key-value: yes
Only get by key, very quick? > One thing of any shape, read as a whole?: no
One thing of any shape, read as a whole? +> Document: yes
One thing of any shape, read as a whole? > Endless writes, known questions?: no
Endless writes, known questions? +> Wide column: yes
Endless writes, known questions? > Not sure? SQL: no
::

Two examples, and they are exact opposites:

::stack Payments and chat
cols: | Payments | Chat
{plain} Data | Accounts and bookings with fixed fields | Short messages
{plain} Writes | Some hundred per second | Hundreds of thousands per second
{plain} Questions | New ones all the time: by day, by customer, by country | Nearly always: "the newest 50 of this chat"
{hot} A mistake means | Money is wrong | A message comes a second later
{good} So | SQL with transactions | Wide column, grouped by chat
::

## Most big systems use several
::flow One original, and helpers for special jobs
App servers:s@0,1
SQL, orders and payments:hl@1,1 | Redis, logins and carts:cache@1,0
Cassandra, messages:db@1,2 | Search engine:w@2,1
App servers > SQL, orders and payments
App servers > Redis, logins and carts
App servers > Cassandra, messages
SQL, orders and payments ~> Search engine: each change
::

But each kind must be run, watched and repaired by somebody. So begin with one, and add the second when you have a reason.

> warn: Two sentences to avoid|"NoSQL, because SQL does not scale." Large companies run SQL with many shards. And: "MongoDB, because I know it." Say what the data needs, and only then a name.

## The official words
| They say | It means |
| **Relational** | Tables with fixed columns, and SQL |
| **Access pattern** | The questions the app will ask |
| **BASE** | Nearly always there, right a little later. The other side of ACID |
| **Polyglot persistence** | Several kinds of database in one system |

!! SQL is my normal choice: rules, joins, transactions, and questions I do not know yet.
!! With NoSQL I start from the questions, and build one table for each question.
!! Chat messages: endless writes and one known question, so a wide-column database, grouped by chat.

?? Which family is best for "give me the newest 50 messages of this chat"?
Wide column: grouped by chat, sorted by time inside the group.
?? What do you lose when you go from SQL to a wide-column database?
Joins, transactions over many rows, and questions that you did not plan for.
?? When is a document database a good choice?
When things look different from each other and are read as a whole.
?? Why does one message stand in two tables there?
Each table answers one question. There are no joins, so the data is copied.
?? You are not sure which database to take. What do you say?
SQL, because it can answer questions that I do not know yet. And I name the point at which I would change.
