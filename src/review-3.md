title: Day 3 out loud
sum: Twenty minutes without reading: the talk between app and server in your own words, some quick choices, and a self test.
words: review day 3 self test recall quiz speaking practice official words vocabulary
speak: 9
---
Page closed, mouth open. Today you can already say something about five of the most asked topics.

## The day in one line
::flow Two sentences for each box
Which calls?:s@0,0 | Safe to repeat?:hl@1,0 | Which style?:s@2,0
How often?:s@0,1 | Who asks?:s@1,1 | News by itself?:s@2,1
Which calls? > Safe to repeat?
Safe to repeat? > Which style?
Which style? > News by itself?
News by itself? > Who asks?
Who asks? > How often?
::

## Say it out loud (8 minutes)
::stack Five small talks
cols: Explain this | Time | These words must be in it
{tcp} The API of a recipe app | 2 min | nouns, GET, POST, page of 20, cursor, 201
{app} Anna pays, and the answer gets lost | 2 min | try again, key, written once, saved answer
{ip} How a message gets from Ben to Anna | 1 min | WebSocket, two servers, channel, number
{eth} What happens at "Sign in with Google" | 1 min | code, once, secret of the shop, token
{good} The rate limiter | 2 min | gateway, coins, atomic, shards, counter is down
::

## Which one do you take?
Say your choice and one reason.

::stack Eight small cases
cols: The case | Your choice?
{plain} The driver on the map moves every 4 seconds, you only watch | ?
{plain} Two people play chess against each other | ?
{plain} The payment company must tell your shop that the money is there | ?
{plain} "Is my export ready?" | ?
{plain} 40 different screens, each needs other fields | ?
{plain} Orders service asks payments service, 5,000 times per second | ?
{plain} A public API for everybody | ?
{plain} Throw a user out at once, all devices | ?
::

## Calculate quickly
::cells In your head. The answers are at the end of this page
row Bucket: room for 50:cool, 5 coins a second:cool, empty now:cool, full in ... seconds?:warm
row Polling: 300 thousand users:cool, every 10 seconds:cool, requests per second?:warm
row Window: last minute 60:cool, this minute 20:cool, a quarter is over:cool, count now?:warm
::

## The words they use
Interviewers use the official names. Cover the simple words with your hand, and explain each name yourself.

::stack The words of day 3
cols: They say | In simple words
{plain} **Resource, endpoint** | A thing with an address, and one line of your API
{plain} **Pagination: offset or cursor** | A long list in pages: by counting, or with a bookmark
{plain} **Idempotent, idempotency key** | Twice does no harm, and the number that makes it so
{plain} **Over-fetching** | More data comes than the screen needs
{plain} **Long polling, SSE, WebSocket** | The server waits with the answer, a pipe, an open line
{plain} **Webhook** | The other company calls your server
{plain} **Pub/sub** | One side calls out, and all who listen get it
{plain} **Throttling, burst** | Holding somebody back, and a short rush
{plain} **Fail open, fail closed** | The counter is down: let everybody in, or nobody
::

## If something was missing
::stack Read only this again
cols: You got stuck at | Read again
{plain} Addresses, pages, 202 | [REST](rest.html)
{plain} Keys, version numbers | [Idempotency](safe-repeats.html)
{plain} GraphQL, gRPC, N + 1 | [gRPC and GraphQL](grpc-graphql.html)
{plain} SSE, WebSocket, webhook | [Live updates](live-updates.html)
{plain} Session, token, code | [Login](login.html)
{plain} Coins, windows | [Rate limits](rate-limits.html)
::

**The eight cases:** SSE (you only watch). WebSocket (both send). Webhook. Polling. GraphQL. gRPC. REST. A session, because the server can delete it (or short tokens and a deleted refresh token).

**The sums:** 10 seconds. 30,000 per second. 60 × 75% + 20 = 65.

!! Four or five calls on the board are enough, if each one is needed for a function.
!! A repeat must be harmless: one key for each wish, written once.
!! Watch only: SSE. Both talk: WebSocket. Server to server: webhook. May be late: polling.

?? What does 202 mean, and when do you use it?
Accepted: the work has begun but is not finished. For everything that takes longer than a few seconds.
?? Why does a cursor not show a row twice when new rows arrive?
It means "after this row" and not "skip so many", so new rows at the top do not matter.
?? What does the server do when the same key comes a second time?
It does not do the work again. It sends the saved answer.
?? How do you stop two people from overwriting each other?
Each save carries the version it began with. If that is old, the server refuses with 412.
?? Name one danger of GraphQL.
The N + 1 problem, or very large questions. Collect the numbers, and limit depth and size.
?? Authentication or authorization: "this is not your order"?
Authorization, code 403.
?? Which two numbers describe a token bucket?
Its size (the largest rush) and the coins per second (the long-term limit).
?? Why does the limiter let people in when its counter is down?
It should protect the API, not stop it. For a login page the decision is the other way round.
?? From day 2: why does one lost packet stop everything in HTTP/2, but not in HTTP/3?
HTTP/2 runs on TCP, which hands over everything in order. HTTP/3 runs on UDP and repairs each answer alone.
?? From day 1: what do you do in the first five minutes of the talk?
Ask: three functions, how many users, how quick, how safe, how old an answer may be.
