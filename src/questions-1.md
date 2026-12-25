title: The 25 questions, part 1: the parts
sum: Thirteen short questions that come again and again, before, inside and after every design. Each one with an answer in five sentences and one small picture.
words: most asked system design questions short answers quick parts
speak: 8
---
These questions stop you in the middle of a design: "Why SQL here?" "What if this comes twice?" Then you have about one minute. That is five sentences. More would be a lecture, less sounds as if you had only heard the word.

> ex: How to use this page|Read the question. Look away and say your five sentences aloud. Then read mine. Put a dot next to each question that did not go well, on paper. Tonight you look only at the questions with a dot.

## 1. What happens when you type an address and press Enter?
1. DNS turns the name into a number, the IP address.
2. TCP opens a line to this machine, and TLS locks it. That takes two round trips.
3. The browser sends its question over HTTP, and a load balancer passes it to one of the app servers.
4. The app server asks the cache or the database, and answers with a page.
5. The browser fetches photos and scripts, mostly from a CDN nearby, and draws the page.

::flow Five steps, and four of them are messages on their way
DNS:s@0,0 | TCP:s@1,0 | TLS:s@2,0 | HTTP:hl@3,0 | Draw:ok@4,0
DNS > TCP
TCP > TLS
TLS > HTTP
HTTP > Draw
::

## 2. SQL or NoSQL?
1. First I ask how the data is read, and what must be exact.
2. SQL is my normal choice: links between tables, rules, transactions, and questions that nobody has thought of yet.
3. A wide-column or key-value store is for very many simple writes that are always asked by one key.
4. The price there: no joins, hardly any transactions over several rows, and I must know the questions beforehand.
5. Often I take both: the orders in SQL, the clicks in a wide-column store.

::stack Which one, and for what?
cols: | SQL | Wide-column or key-value
{plain} Strong in | Rules, links, transactions | Endless writes on many machines
{plain} Weak in | Writes on many machines | Joins, new questions
{good} Take it for | Orders, money, users, nearly every start | Messages, measurements, logins
::

## 3. What is an index, and what does it cost?
1. A second, sorted list that points to the rows. It is built as a wide, flat tree.
2. So a row out of a billion is about four steps away, and nobody has to read the whole table.
3. The order of the columns matters: first the one that I compare with "equals", then the one that I sort by.
4. The price is space, and each write must also change every index.
5. So I add an index only for a question that is really asked often.

::cells An index on (user, day): the rows of user 7 lie together, already sorted
row Index: 6 / 9 May, 7 / 1 May:ok, 7 / 4 May:ok, 7 / 8 May:ok, 8 / 2 May
brace 1-3: one look
::

## 4. The database is too slow. What do you do?
1. First I measure which question is slow. Very often only an index is missing.
2. If the same things are read again and again, I put a cache in front.
3. If there is still too much reading, I add followers. The price: they are a moment behind.
4. If there is too much writing, I first take a larger machine.
5. Only then I cut the data into shards, because joins and transactions over several shards are hard.

::steps Up the stairs, as slowly as possible
Measure | Which question is slow? Is an index missing? | today
Cache | Things that are read often, in memory | this week
Followers | More machines for reading | this week
Larger machine | For more writing, nothing changes in the program | this month
Shards | Cut the data, nearly without a way back | last
::

## 5. How do you choose a shard key?
1. I look at the most frequent question. It should go to one shard only.
2. The key needs very many different values, and all of them about equally busy. The number of the user is good, the country is bad.
3. The time is bad: today everybody writes into the shard of this month.
4. One very famous value stays a problem. I keep it in a cache, or I spread it over several parts.
5. And I put the shards on a ring, so that a new machine moves only a small part of the data.

::cells Where do the writes of today land?
row By user: 26%:ok, 24%:ok, 25%:ok, 25%:ok
row By month: 0%:dim, 0%:dim, 0%:dim, 100%:hot
row Shard: 1:gap, 2:gap, 3:gap, 4:gap
::

## 6. What does the CAP theorem say?
1. If the line between the copies is cut, a system has to choose: correct or open.
2. Correct means that a part of the machines says "not now". I take it for money, seats and stock.
3. Open means that everybody gets an answer, perhaps an old one. I take it for likes, feeds and profiles.
4. The cut itself is not a choice. Lines do break.
5. I do not choose once for the whole system. I choose for each feature.

::flow The line is cut. What does the smaller side say?
Two copies:db@0,1 | One copy, alone:db@1,1
Correct, "not now":bad@2,0 | Open, "perhaps old":ok@2,2
Two copies -- One copy, alone: cut
One copy, alone => Correct, "not now"
One copy, alone +> Open, "perhaps old"
::

## 7. How does a cache stay fresh?
1. I use cache aside: look into the cache, and if it is not there, read the database and put it in.
2. When something changes, I write into the database first, and then I delete the copy.
3. Each copy also has a lifetime, in case a delete gets lost.
4. If a famous copy ends, only one request may fetch it again. The others wait, or they get the old value.
5. The price is a moment of old data. So the last seat never comes from a cache.

::seq First the database, then delete the copy
App server | Cache | Database
0>1: price of the lamp?
1=>0: not here
0>2: price of the lamp?
2+>0: 30
0>1: keep it for 5 minutes
--- the price changes
0>2: 1. now it is 25
0>1: 2. delete the lamp
::

## 8. When do you use a queue, and when Kafka?
1. A queue takes all the work for which nobody has to wait: emails, small pictures, lists.
2. It is also a buffer. In a rush the work piles up in the queue, and the workers go on calmly.
3. In a normal queue a message is gone when a worker has done it.
4. Kafka is a log: messages stay for days, and each group reads them at its own speed. I take it when several teams want the same events.
5. The price: things happen a moment later, and a message can come twice. I watch the age of the oldest message.

::cells Kafka: one log, and each group has its own bookmark
row Log: 1, 2, 3, 4, 5, 6, 7, 8
ptr 2: search team
ptr 7: email team
::

## 9. The same request comes twice. What happens?
1. That is normal. After a timeout nobody knows whether only the answer got lost.
2. So the phone makes a key for each wish, and sends the same key with each try.
3. The server saves the key and the change in one transaction. A unique rule lets each key in only once.
4. If the key is already there, it changes nothing and sends the saved answer.
5. My workers do the same with the number of the message.

::seq Paid once, asked twice
Phone | Server
0: makes the key 8f3a for this wish
0>1: pay 30, key 8f3a
1: saves the key and the payment
1x>0: paid
wait 0: silence
0>1: pay 30, key 8f3a || the second try
1+>0: paid || the saved answer
::

## 10. Two people want the last seat. Who gets it?
1. Never first look and then write. In between, the other one looks too.
2. I do both in one UPDATE: "held by Anna, if it is still free". One row changed means won, no row changed means lost.
3. Paying takes minutes, so the hold gets an end time. After that the seat counts as free.
4. A unique rule on show and seat is the last wall, whatever happens in the program.
5. The price: all who want the same seat wait for one row. So in a great rush I put a waiting room in front.

::seq The database decides, and it takes one after the other
For Anna | Seat A5 | For Ben
0>1: held, if it is free
2>1: held, if it is free
1+>0: 1 row changed
1=>2: 0 rows changed
2: "Sorry, just taken"
::

## 11. Polling, SSE or WebSocket?
1. Polling means that the phone asks again and again. It is simple, but most answers are "nothing new".
2. SSE is one answer that never ends. Only the server speaks: prices, live comments, progress.
3. With a WebSocket both sides speak at any time: chat, games, writing together.
4. An open line belongs to one server. So I need a list of who is where, or a shared channel.
5. If the app is closed, no line helps. Then I send a push message over Apple or Google.

::stack Who speaks?
cols: Way | Who speaks | Good for
{plain} **Polling** | The phone asks | Rare news, for example "is my video ready?"
{tcp} **SSE** | Only the server | Prices, live comments, progress
{good} **WebSocket** | Both sides | Chat, games, writing together
::

## 12. Another service is slow or down. What does yours do?
1. Every call has a timeout. Without one, my own servers fill up with waiting requests.
2. I try again only two or three times, with growing pauses and a bit of chance, and only if twice does no harm.
3. If most calls fail, a circuit breaker opens. Then I do not even ask for half a minute.
4. The user gets something smaller: an old value, a page without this part, or "we will send it later".
5. Work that may not get lost goes into a queue and waits there.

::flow The circuit breaker
Closed, all normal:ok@0,0 | Open, do not even ask:bad@2,0
Half open, one test:cache@1,1
Closed, all normal => Open, do not even ask: too many errors
Open, do not even ask > Half open, one test: after 30 s
Half open, one test +> Closed, all normal: it works
Half open, one test => Open, do not even ask: it fails
::

## 13. And if this box dies? How do you even notice?
1. I put my finger on each box. What exists only once gets a twin, in another building.
2. The others need room: with three servers each may be only two thirds full.
3. I notice it with four numbers for each service: traffic, errors, p99, and how full it is. Plus one number of the product, for example orders per minute.
4. If something is wrong, I first stop the pain: back to the old version, or switch the part off. Then I search for the reason.
5. Most failures come from changes. So a new version goes to 1% of the people first.

::stack The finger on four boxes
cols: It dies | What people notice | Who takes over
{plain} An app server | Nothing | The others, if they have room
{plain} The leader | About 30 seconds without saving | A follower
{plain} The cache | Slower, and the database gets everything | Its copy, and a brake in front of the database
{plain} A worker | Something comes later | Another worker gets the message
::

## How many went well?
::steps Count the questions without a dot
10 to 13 | Leave it like that. Tonight you look only at the few with a dot | ready
6 to 9 | Say those with a dot aloud once more this evening, one minute each | nearly
Under 6 | Read the review pages of the days that you miss. Leave out the second mock interview today | a bit more
::

!! I need X, so I take Y, because of Z. The price is W, and here that is fine.
!! One UPDATE with a condition: one row changed means won, no row changed means lost.
!! Twice is normal. So I make sure that twice does no harm.

?? And a few that are even shorter. Layer 4 or layer 7 load balancer?
Layer 4 sees only addresses and ports, it is very quick. Layer 7 reads the request, so it can send /photos to other servers than /pay.
?? REST, gRPC or GraphQL?
REST for the outside, gRPC between my own services, GraphQL when many different screens need different fields.
?? What does p99 = 300 ms mean?
99 of 100 requests are quicker than 300 ms.
?? One program or many services?
One program with clear walls inside. I take a part out when it has a reason: another team, another load, another risk.
?? UUID or a counter?
With one database it may count. With many servers a UUID version 7 or a Snowflake number, both sorted by time.
?? How do two services stay together without a common transaction?
With a saga: small steps, each with an opposite step. And an outbox, so that no message is forgotten.
?? What is a Bloom filter good for?
It says "surely not" or "maybe" from very little memory. So I save the expensive look when the thing is surely not there.
