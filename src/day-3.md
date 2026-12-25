title: Day 3: today's plan
sum: The talk between the app and the server: which questions there are, what happens when one comes twice, how news arrives by itself, who is asking, and how often they may.
words: plan day 3 timetable schedule warm up quick questions
---
Yesterday you followed a request to the door of your system. Today it is about the talk itself. In step 3 of every interview you write the API on the board, and nearly every question after that touches one of today's topics.

::cells Where you are
row Week 1: 1:ok, 2:ok, 3:hot, 4, 5, 6, 7
row Week 2: 8, 9, 10, 11, 12, 13, 14
::

## The questions of today
::stack Six questions, six lessons
cols: The question | The lesson
{tcp} How do I write down what the app may ask? | REST done well
{app} What if the same request comes twice? | Idempotency
{ip} When is another style better than REST? | gRPC and GraphQL
{eth} How does news arrive without asking for it? | Live updates
{good} Who is asking, and what may they do? | Login
{hot} How often may they ask? | Rate limits
::

## The three hours of today
::plan Today's timetable
read | day-3 | This plan and questions about days 1 and 2 | 10 | first
read | rest | REST: an API that nobody has to guess | 14 | first
read | safe-repeats | Idempotency: when a request comes twice | 13 | first
break | | Stand up, drink some water | 5
read | grpc-graphql | gRPC and GraphQL: when REST is not the best | 13
read | live-updates | Live updates: polling, SSE, WebSocket, webhook | 14 | first
break | | A short walk through the flat | 5
read | login | Login: who are you, and what may you do? | 13
read | rate-limits | Rate limits: how much is allowed? | 15 | first
break | | Stand up again | 5
do | try-rate-limiter | Your turn: design a rate limiter | 30 | first
read | solve-rate-limiter | Solution: a rate limiter for a million requests per second | 17 | first
say | review-3 | Day 3 out loud | 21
::

## After today you can
- write four or five good API calls in three minutes,
- cut a long list into pages, and say why the usual way gets slow,
- make a payment safe, even when the phone sends it twice,
- choose between REST, GraphQL and gRPC with one reason each,
- choose between polling, SSE, WebSocket and webhook,
- explain how a site knows who you are, with a session or with a token,
- answer your first real interview question: "Design a rate limiter".

## Where we are in the big picture
::flow Today: the red line, and what is said on it
User:c@0,1 | DNS:s@1,0 | Load balancer:lb@1,1 | CDN:cache@1,2
App servers:hl@2,1 | Cache:cache@2,0 | Queue:q@2,2
Database:db@3,0 | File storage:st@3,1 | Workers:w@3,2
User > DNS
User => Load balancer
User > CDN
Load balancer => App servers
App servers > Cache
App servers > Database
App servers > File storage
App servers > Queue
Queue > Workers
::

## Warm up: method and code
Say it before you open the questions.

::stack Which method, and which code in the answer?
cols: Somebody wants to | Method | Code
{plain} write a new recipe | ? | ?
{plain} change only the title of recipe 7 | ? | ?
{plain} see a recipe that does not exist | ? | ?
{plain} delete the recipe of somebody else | ? | ?
::

!! In step 3 I write down the few calls that carry the whole product, each with its method and address.
!! Everything that costs money must be safe to repeat.
!! I ask who must hear the news, and how quickly, before I choose between polling, SSE and WebSocket.

?? The four lines above: which method and code?
POST and 201. PATCH and 200. GET and 404. DELETE and 403.
?? Which kind of question does your computer ask its DNS resolver: recursive or iterative?
Recursive. It wants the final answer. The resolver then walks step by step.
?? TCP or UDP for a payment, and why?
TCP. Every byte must arrive, and in order.
?? What does a load balancer on layer 7 see that one on layer 4 does not?
The request itself: path, host name, cookie.
?? How do you bring a new version of a script to all browsers at once?
With a new file name. The page then points to the new name.
?? What does stateless mean for an app server?
It keeps nothing about earlier requests, so any server can answer.
?? One SQL database: how many writes per second, roughly? And one Redis?
About 5,000 writes on the database, about 100,000 operations on Redis.
