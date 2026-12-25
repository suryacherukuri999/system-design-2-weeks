title: Sheet 2: which tool when
sum: From the need to the part and to a name, twelve choices with a reason for each side, and the question that follows each tool.
words: cheat sheet which database when to use which tool comparison product names
---
Always in this order: first the **need**, then the **kind of part**, and the product name only at the end, with the words "for example". Then nobody can catch you on a detail of a product that you do not know.

## From the need to the name
::stack You need this, so you take that
cols: You need | You take | For example
{good} Facts with rules, all or nothing | SQL database | PostgreSQL, MySQL
{hot} Endless writes, always asked by one key | Wide-column store | Cassandra, DynamoDB
{warm} Quick copies, counters, rankings, holds | Memory store | Redis
{tcp} Photos, videos, backups | File storage | Amazon S3
{tcp} The same files near all people | CDN | Cloudflare, CloudFront
{ip} Words, spelling mistakes, the best hits first | Search index | Elasticsearch
{app} Work that can wait | Queue | SQS, RabbitMQ
{app} Events that several teams read | Log | Kafka
{eth} Sums over a stream, minute by minute | Stream job | Flink
{eth} A report over all the years | Batch job, column store | Spark, BigQuery
{plain} Who is the leader? Who is alive? | A small store that agrees | etcd, ZooKeeper
::

## Which database? Four questions
::flow Ask from top to bottom. The first yes wins
Large files?:hl@0,0 | File storage:st@1,0
Words in texts?:hl@0,1 | Search index, as a copy:db@1,1
Endless writes, one key?:hl@0,2 | Wide-column store:db@1,2
May it get lost, must be quick?:hl@0,3 | Redis:cache@1,3
Everything else:s@0,4 | SQL:ok@1,4
Large files? > File storage: yes
Words in texts? > Search index, as a copy: yes
Endless writes, one key? > Wide-column store: yes
May it get lost, must be quick? > Redis: yes
Everything else > SQL
Large files? ~> Words in texts?
Words in texts? ~> Endless writes, one key?
Endless writes, one key? ~> May it get lost, must be quick?
May it get lost, must be quick? ~> Everything else
::

## Twelve choices
There is no best one. There is a reason for each side.

::stack Data
cols: The choice | The left one, if | The right one, if
{plain} Followers or shards | much is read | much is written, or it does not fit
{plain} Stored once or copied | it changes often | it is read much more than changed
{plain} Lock or version number | many want the same thing | clashes are rare
{plain} Correct or open | money, seats | likes, feeds
{plain} Counter or Snowflake number | one database | many servers
{plain} Page number or cursor | a small, quiet list | a list that grows while you read
::

::stack Ways
cols: The choice | The left one, if | The right one, if
{plain} Ask now or queue | the user needs the answer | the user does not have to wait
{plain} Queue or Kafka | one worker does it, done | several groups read, and read again
{plain} SSE or WebSocket | only the server speaks | both speak
{plain} Push or pull | normal people post | stars post
{plain} Night job or stream | tomorrow is early enough | somebody decides something now
{plain} One program or services | one team | teams or loads stand in each other's way
::

## Each tool brings its own question
You say "cache", and the next question is already on its way. Have the answer ready.

::stack You say it, they ask, you know
cols: You say | They ask | Your answer
{warm} Cache | "How does it stay fresh?" | Database first, then delete the copy. Plus a lifetime
{plain} Followers | "How old is the answer?" | Usually under a second. My own things come from the leader
{plain} Shards | "Which key? And a star?" | The key of the most frequent question. A star is cached, or spread
{app} Queue | "And if it comes twice?" | The number of the message is noted in the same transaction
{tcp} WebSocket | "How do you find Ben's server?" | A list in Redis, or a shared channel
{ip} Search index | "How does it hear of a change?" | From the log of the database, about a second later
{tcp} CDN | "And a new version of the file?" | Each version gets a new name
{hot} Hold, lock, lease | "And if the owner dies?" | It has an end time
{plain} Workers | "And if one dies in the middle?" | Nobody says "done", so another one gets the message
::

## Which family does the question belong to?
::stack Six problems that come back again and again
cols: The problem | You find it in | The key to it
{app} **Live** | Chat, live comments, shared documents | Open lines, and finding the right server
{tcp} **Places** | Taxis, restaurants, friends nearby | Boxes with names, and nine of them
{ip} **Feeds** | Instagram, news | Ready lists, and stars the other way round
{eth} **Media** | YouTube, music, photo sites | File storage, workers, CDN
{good} **Search** | Text search, suggestions | A word index, or ready answers
{hot} **Money and seats** | Tickets, hotels, payments | Conditional update, hold, key for one wish
::

!! First the need, then the kind of part, then "for example" and a name.
!! With every tool I say what I give up for it.
!! I take few tools that I know well. A special one needs a number that proves it.

?? 100,000 measurements per second, always asked by machine and day. Which store?
A wide-column store, with the machine and the day as the key.
?? The ten best players out of ten million, new every second?
A sorted set in Redis.
?? "Why not simply Kafka for everything?"
Kafka is good when several groups read the same events. For simple tasks a queue is easier: one worker, done, gone.
?? You say "shards". Which two questions come next?
Which key, and what about one very famous value.
?? Your list of comments grows while people read. Page number or cursor?
A cursor. With page numbers people see some comments twice.
