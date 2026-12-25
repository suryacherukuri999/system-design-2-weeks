title: The load balancer: sharing the visitors
sum: One address outside, many servers inside. How it chooses, how it notices a dead server, what "layer 7" can do, and who stands beside it: reverse proxy and API gateway.
words: load balancer round robin least connections weighted hash two random choices layer 4 layer 7 health check draining sticky reverse proxy forward proxy api gateway active passive failover
---
One app server can take perhaps 1,000 requests per second. You have 5,000. So you need several servers, and somebody who sends each visitor to one of them.

> ex: At the airport|One line of people, ten desks, and one person who says "desk 4, please". That person sees which desks are free, and closes one when it breaks.

::flow One address outside, many servers inside
Users:c@0,1 | Load balancer:hl@1,1
App server 1:s@2,0 | App server 2:s@2,1 | App server 3, dead:x@2,2
Users > Load balancer: all requests
Load balancer +> App server 1
Load balancer +> App server 2
Load balancer -- App server 3, dead: nobody
::

It gives you three things: **more power** (just add servers), **safety** (a dead server is left out), and **updates without a break** (take one out, update it, put it back).

## How does it choose?
::stack Five ways to choose
cols: Way | How | Good when
{tcp} **Take turns** (round robin) | 1, 2, 3, 1, 2, 3 ... | All servers and requests are alike
{tcp} **With weights** | The big server gets 3 of 4 | Servers differ in size
{ip} **Fewest open requests** (least connections) | The one that has the least to do right now | Some requests take long
{app} **By a key** (hashing) | From the user number a server is calculated, always the same one | The server has useful things of this user in memory
{eth} **Two random choices** | Look at two by luck, take the emptier one | There are very many servers
::

Taking turns is simple, but it counts requests, not work:

::lanes Each server got two requests. App server 1 got the two heavy ones
x: 0, 1 s, 2 s, 3 s, 4 s, 5 s
lane App server 1 :: 0-2.5 report:hot; 2.5-5 report:hot
lane App server 2 :: 0-0.7 small:ok; 0.7-1.4 small:ok
lane App server 3 :: 0-0.7 small:ok; 0.7-1.4 small:ok
::

"Fewest open requests" does not have this problem. The two reports are still open, so app server 1 gets nothing new. This is a good standard answer.

You may also hear of **sticky sessions**: the same user always goes to the same server. Try to live without them. If this server dies, everything it knew about its users is gone. Servers that remember nothing (day 1) are better.

## How does it notice that a server is dead?
It asks each one every few seconds: "Are you well?" This is a **health check**.

::seq Three failed checks, then no more visitors
Load balancer | App server 2
0>1: GET /health
1+>0: 200 OK
0x>1: GET /health || no answer
0x>1: GET /health || no answer
0x>1: GET /health || no answer
0!: three times nothing: leave it out
wait 0: keep asking every 5 seconds
0>1: GET /health
1+>0: 200 OK
0>1: GET /health
1+>0: 200 OK
0+: two good answers: put it back
::

What should `/health` look at? Only at this one server. If it also checks the database, a short hiccup of the database makes **all** servers look dead at the same moment, and the whole site is gone.

## Taking a server out gently
Before an update, a server gets no **new** requests, but may finish the ones it has. This is called **draining**.

::lanes Updating app server 1 without anybody noticing
x: 0, 30 s, 60 s, 90 s, 120 s, 150 s
lane App server 1 :: 0-1 normal:ok; 1-2 drain:warm; 2-3.4 update:hot; 3.4-5 normal:ok
lane App server 2 :: 0-1 normal:ok; 1-3.4 takes more:cool; 3.4-5 normal:ok
::

## Layer 4 or layer 7?
::stack How much of the request does it read?
cols: | Layer 4 | Layer 7
{plain} Sees | Addresses and ports | The whole HTTP request
{plain} Can choose by | Nothing more than that | Path, host name, cookie
{plain} The lock (TLS) | Passes through | Ends here
{good} Take it for | Databases, games, very high numbers | Websites and APIs, nearly always
::

::flow Layer 7 can send different paths to different groups
User:c@0,1 | Layer 7 load balancer:hl@1,1
Web servers:s@2,0 | API servers:s@2,1 | New version, 5%:w@2,2
User > Layer 7 load balancer
Layer 7 load balancer > Web servers: /
Layer 7 load balancer > API servers: /api
Layer 7 load balancer ~> New version, 5%: a few, to test
::

The small group with the new version is a nice trick: only 5% of the users get it. If there are no more errors than before, you give it to everybody.

## And if the load balancer itself dies?
Then everything is down. So there are always at least two of them.

::flow A pair: one works, one watches
Users:c@0,0 | Shared address 203.0.113.7:t@1,0
Load balancer A (active):hl@1,1 | Load balancer B (waiting):lb@2,1
App servers:s@1,2
Users > Shared address 203.0.113.7
Shared address 203.0.113.7 > Load balancer A (active): belongs to A
Load balancer A (active) <> Load balancer B (waiting): alive? every second
Load balancer A (active) > App servers
Load balancer B (waiting) ~> App servers: ready to
::

In the cloud you do not build this yourself. You take the load balancer of the provider, and it already runs on several machines in several buildings. One sentence is enough: "It is a managed one, so it is not a single point of failure."

## The relatives: who stands at the door?
A machine that takes requests in the name of others is called a **proxy**. The question is only: whose helper is it?

::flow One helps the users, one helps the servers
Laptops of a company:c@0,0 | Forward proxy:hl@1,0 | Websites:x@2,0
Users of the world:c@0,1 | Reverse proxy:hl@1,1 | Your servers:s@2,1
Laptops of a company > Forward proxy
Forward proxy > Websites: hides who asks
Users of the world > Reverse proxy
Reverse proxy > Your servers: hides who answers
::

::stack Three kinds of reverse proxy, each with a special talent
cols: Name | Special talent | Example
{ip} **Load balancer** | Spreads requests over many equal servers and skips dead ones | AWS ALB, HAProxy
{app} **API gateway** | Knows the API: who is it, how many calls may they make, which service is meant? | AWS API Gateway, Kong
{eth} **CDN** | Stands in hundreds of cities and keeps copies | Cloudflare, CloudFront
::

When you have many services behind one address, you draw an **API gateway** where the load balancer stands: it checks the login and the limits once, for all of them. With one simple app, a load balancer is enough.

## The official words
| They say | It means |
| **L4, L7** | Looks only at addresses, or reads the call |
| **Active passive** | A second one waits, and takes over the address |
| **Connection draining** | No new calls, the old ones may finish |

!! I use a layer 7 load balancer with health checks, and I keep the app servers stateless.
!! Fewest open requests is safer than taking turns when some requests take much longer.
!! The load balancer must not be a single point of failure, so it runs as a pair, or I take a managed one.

?? Taking turns sounds fair. When does it go wrong?
When requests differ. One server can get all the heavy ones, because only the number is counted.
?? How does a load balancer find out that a server is dead?
With health checks: it asks every few seconds, and after some missing answers it leaves the server out.
?? Why should the health check not test the database?
If the database has a short problem, all servers fail the test together, and the whole site is gone.
?? What can layer 7 do that layer 4 cannot?
Read the request, and so choose by path, host name or cookie.
?? What does an API gateway do besides passing requests on?
It checks the login, counts the calls of each customer, and finds the right service.
