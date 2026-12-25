title: Security in ten minutes
sum: Nobody expects an expert in a system design interview. But six habits you should be able to name, each with the attack that it stops.
words: security sql injection xss least privilege encryption in transit encryption at rest secrets ddos prepared statement private network defence in depth audit
---
Every system on the internet is attacked from the first minute, mostly by programs that try all addresses one after the other. In the interview one good minute about it is enough. This page gives you the material for that minute.

> ex: A castle|One wall is not enough. There is water around it, then a wall, then a gate with guards, and the treasure lies in a locked room. Who gets over one of them stands in front of the next.

::flow Several walls, one behind the other
Internet:c@0,0 | DDoS shield, CDN:hl@1,0 | Load balancer:lb@2,0
Database:db@0,1 | Services:s@1,1 | Gateway, login, limits:hl@2,1
Internet > DDoS shield, CDN
DDoS shield, CDN > Load balancer
Load balancer > Gateway, login, limits
Gateway, login, limits > Services
Services > Database
::

## 1. Trust nothing that comes from outside
Everything in a request can be made up: fields, prices, even the "hidden" ones. The check in the browser is only comfort for honest people. The **server** has to check it again.

::seq The price comes from the client? Then it will be 1 cent
Attacker | Shop
0=>1: POST /orders { lamp, price: 0.01 }
1!: takes the price from the request
1>0: thank you for your order
---+ Better
0=>1: POST /orders { lamp, price: 0.01 }
1+: looks up the price: 30 dollars
::

## 2. Logged in does not mean allowed
You know this hole from day 3: Anna opens `/orders/43`, and it belongs to Ben. It is the most common one of all. The habit: put the owner into every question, `WHERE id = 43 AND customer = 1`. The number of the customer comes from the login, never from the request.

## 3. Text of a user is never a command
A program glues what somebody typed into an SQL command. The attacker types this as the name:

::note What the attacker types as the name
' OR '1'='1 || looks harmless
SELECT * FROM customers WHERE name = '' OR '1'='1' || and this is the finished command: "1 = 1" is always true, so ALL customers come back
::

The habit: never glue. Give the text to the database separately. This is called a **prepared statement**, and every language has it. The same idea helps on a web page: a comment such as `<script>...</script>` must be **shown** as text and never run. Otherwise it runs in the browser of every reader, with their login. That attack is called **XSS**.

## 4. Few rights, and a locked inner part
The service that shows photos needs to **read** photos. It does not need to delete them, and it need not see the customers. If somebody breaks into it, the damage stays small. This is called **least privilege**. And the database cannot be reached from the internet at all:

::flow The database is not reachable from the internet
Internet:c@0,0 | Load balancer:lb@1,0
Services:s@1,1 | Database:db@2,1
Internet > Load balancer
Load balancer > Services
Services > Database
zone Open part@1,0,1,0
zone Private network@1,1,2,1
::

Passwords for the database do not belong in the code. They lie in a safe for secrets, and each service gets only its own.

## 5. Locked on the way, and locked at rest
In the official words: **encryption in transit** and **encryption at rest**.

::stack Two places
cols: | On the way | At rest
{plain} Protects against | Somebody who listens on the line | Somebody who steals a disk or a copy
{plain} With | TLS, also between your own services | Encrypted disks, single fields extra
{plain} Does not protect against | A hacked server | A program that is allowed to read
::

Card numbers you do not keep at all (day 11). Passwords you keep only as a slow hash with salt (day 3).

## 6. Far too many at once
Thousands of hacked devices send requests at the same time, until nothing works any more. This is a **DDoS** attack.

::steps What helps, from the outside to the inside
A large network in front | A CDN swallows most of it far away from you
Filters | Drop packets that make no sense
Rate limits | Per address, per user
A riddle for suspicious ones | "Are you a human?"
Refuse early | A quick 503 instead of a collapse
::

## Your minute in the interview
::stack Learn this, and say it in one minute
cols: Layer | What you say
{app} **The door** | "Everything over HTTPS, a CDN in front, a limit for each user"
{tcp} **Who are you?** | "Short tokens, checked at the gateway"
{hot} **May you?** | "Each service checks the owner at every request"
{ip} **Input** | "The server checks everything. User text never becomes a command"
{eth} **Data** | "Locked on the way and at rest, passwords only as slow hashes"
{good} **Inside** | "Private network, few rights, secrets in a safe"
{plain} **Afterwards** | "We write down who did what"
::

## The official words
| They say | It means |
| **Authentication, authorization** | Who are you, and what may you do |
| **JWT, OAuth 2.0** | The signed badge, and letting an app act for you |
| **Defense in depth** | Several walls, one behind the other |
| **Audit log** | Who did what and when |

!! Being logged in is not enough. Each request is checked: may this person touch this very thing?
!! Text of a user never becomes a command. I use prepared statements, and I show text only as text.
!! Several walls, few rights and a private network. So one mistake does not open everything.

?? Why does a check in the browser not protect you?
An attacker does not use your page. They send requests directly. The server has to check.
?? How do you stop SQL injection?
Prepared statements: the command and the text of the user travel separately.
?? What is least privilege?
Each program gets only the rights that it really needs.
?? What does "encrypted at rest" protect against, and against what does it not?
Against a stolen disk. Not against somebody who gets into a program that may read the data.
?? What stops a DDoS attack first, long before your servers?
A large network in front, such as a CDN.
