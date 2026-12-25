title: Scaling: from one computer to millions of users
sum: The same app, drawn again and again, each time for more people. What hurts first, and which part helps. After this lesson you know all the usual parts.
words: scaling vertical scaling horizontal scaling scale up scale out stateless read-heavy bottleneck single point of failure spof grow million users
---
Nobody builds a system for ten million people on the first day. You begin small, look what breaks first, and add the one part that helps. Here is the whole way, with an app where people share recipes and photos.

## Two directions
::stack Bigger, or more?
cols: | Bigger machine (vertical) | More machines (horizontal)
{plain} Idea | More cores and memory in the same box | Several normal boxes side by side
{plain} Work for you | None | A load balancer, and no data kept in the servers
{plain} Limit | The largest machine you can buy | Hardly any
{plain} If one dies | Everything stands still | The others go on
{good} Good for | Databases, at the beginning | Web servers
::

The left way is called **vertical scaling** (up), the right way **horizontal scaling** (out). Up is easy, so you begin there. But the very big machines cost far more than many small ones with the same power, and there is a largest one you can buy.

::plot For big machines the price climbs faster than the power
x: how much it can do
y: price
xt: 1, 2, 4, 8, 16
yt: 1, 20, 40
line one bigger machine [hot]: 1 1, 2 2.2, 4 5, 8 14, 12 27, 16 45
line many normal ones [good]: 1 1, 2 2.1, 4 4.2, 8 8.5, 16 17
::

## Start: everything on one computer
::flow Good for some hundred users
Users:c@0,0 | One machine, with program and database:hl@1,0
Users > One machine, with program and database
::

Cheap and simple. But if it breaks, everything is gone. A part that exists only once and stops everything when it dies is called a **single point of failure**.

## Too many visitors: more servers
First the database moves to its own machine. Then the program runs on several machines, the **app servers**. A **load balancer** stands in front and sends each request to one of them.

::flow A load balancer shares the work
Users:c@0,1 | Load balancer:lb@1,1
App server 1:s@2,0
App server 2:s@2,1
App server 3:s@2,2
Database:db@3,1
Users > Load balancer
Load balancer > App server 1
Load balancer > App server 2
Load balancer > App server 3
App server 1 > Database
App server 2 > Database
App server 3 > Database
::

One app server dies? The load balancer notices and sends everybody to the others.

### The servers must not remember you
::seq The trap: the login was kept in the memory of server 1
Anna | Load balancer | Server 1 | Server 2
0>1: login
1>2: login
2: remembers Anna
0>1: show my cart
1=>3: show my cart || this time another server
3=>0: who are you? || Anna must log in again
::

The cure: a server keeps nothing about the user between two requests. What must be remembered (login, shopping cart) lies in a shared place that all servers can reach. Such servers are called **stateless**. Then any server can answer any request, and a dead one is no drama.

::flow Shared memory: any server will do
App server 1:s@0,0 | Logins:cache@1,1
App server 2:s@0,1
App server 3:s@0,2
App server 1 > Logins: who is this?
App server 2 > Logins
App server 3 > Logins: who is this?
::

## The same questions again and again: a cache and a CDN
Now the database is the slowest part. But most people ask for the same things: the newest recipes, the famous ones.

- A **cache** is a small, very fast store in memory. The app server looks there first. Redis is the best-known product.
- A **CDN** (content delivery network) keeps copies of files such as photos in hundreds of cities, close to the users.
- The photos themselves lie in **file storage** (also called object storage, for example Amazon S3): cheap, and without end. The database only keeps their address.

::flow Most requests no longer reach the database
Users:c@0,0 | CDN:cache@1,0 | File storage:st@2,0
Load balancer:lb@0,1 | App servers:s@1,1 | Cache:cache@2,1
Database:db@2,2
Users +> CDN: photos
CDN > File storage: only once
Users > Load balancer
Load balancer > App servers
App servers +> Cache: 95%
App servers > Database: 5%
::

## Still too much reading: copies of the database
::flow One machine for writing, several for reading
Leader:hl@1,0
Follower 1:db@0,1 | Follower 2:db@2,1
App servers:s@1,2
App servers => Leader: writes
App servers > Follower 1: reads
App servers > Follower 2: reads
Leader ~> Follower 1: each change
Leader ~> Follower 2: each change
::

All changes go to one machine, the **leader**. It passes them on to the **followers** (also called read replicas), and people read from those. Most apps read 10 to 100 times more than they write. They are **read-heavy**, so this helps a lot. And if the leader dies, a follower can take its place.

## Slow work blocks everybody: a queue
Making five small versions of a photo takes seconds. The user should not wait for that. So the app server writes a note on a list, the **queue**, and answers at once. Other machines, the **workers**, take the notes and do the work.

::flow Quick answer now, heavy work later
App servers:s@0,0 | Queue:q@1,0 | Workers:w@2,0
Emails:x@3,0 | Smaller photos:x@3,1
App servers > Queue: "make small photos"
Queue > Workers
Workers > Emails
Workers > Smaller photos
::

## Too much data, or too many writes: shards
Copies do not help with writing, because every copy must take every write. Then the data is **cut**: users A to M on one machine, N to Z on another. Such a piece is called a **shard**. This is a big step, so it comes late.

::cells Copies and shards are not the same
row Copy 1: users A to M:ok, users N to Z:ok
row Copy 2: users A to M:ok, users N to Z:ok
row Shard 1: users A to M:cool, :gap
row Shard 2: :gap, users N to Z:cool
note: Copies: every machine has everything. Shards: every machine has its own part.
::

## The whole way on one page
| Users | What usually hurts first | What you add |
|---|---|---|
| 100 | Nothing | One machine |
| 10,000 | One machine is a single point of failure | Own database, two app servers, load balancer |
| 100,000 | The database is busy with reading | Cache, CDN, followers |
| 1 million | Slow work blocks the servers | Queue and workers |
| 10 million and more | Too many writes, too much data | Shards, several data centres |

These numbers are only a feeling. A small chat may need shards earlier, a news page much later.

> ex: The narrow bridge|A road with four lanes leads over a bridge with one lane. A fifth lane helps nobody. First find the bridge. The slowest place in a system is called the **bottleneck**.

## The official words
| They say | It means |
| **SPOF (single point of failure)** | The one part that takes everything down with it |
| **Autoscaling** | Machines come and go with the number of users |

!! I start simple and add a part only when I can say which problem it solves.
!! The app servers are stateless, so I can add, remove or lose them at any time.
!! Followers help with reading. Shards help with writing and size.

?? What does stateless mean?
The server keeps nothing about earlier requests. What must be remembered lies in a shared place, or comes with the request.
?? The site is slow and the app servers are only 20% busy. Do more app servers help?
No. The bottleneck is somewhere else, probably in the database.
?? Which problem do followers of the database not solve?
Too many writes. Every copy must take every write.
?? Why does a queue stand between the app server and the workers?
So that the user gets the answer at once, and slow work is done a moment later.
?? Why not begin with shards and five data centres?
It costs much money and work and makes every change harder, for a problem you do not have yet.
