title: Day 2 out loud
sum: Twenty minutes without reading: explain the front door in your own words, fill in the gaps, and test yourself.
words: review day 2 self test recall quiz speaking practice official words vocabulary
speak: 9
---
Page closed, mouth open. If you do not find a word, wait ten seconds before you look. These ten seconds are the learning.

## The day in one line
::flow Two sentences for each box: what is it for, and how does it break?
DNS:s@0,0 | TCP:s@1,0 | TLS:s@2,0
CDN:cache@0,1 | Load balancer:lb@1,1 | HTTP:s@2,1
DNS > TCP
TCP > TLS
TLS > HTTP
HTTP > Load balancer
Load balancer -- CDN
::

## Say it out loud (8 minutes)
::stack Five small talks
cols: Explain this | Time | These words must be in it
{tcp} "What happens when I press Enter?" | 1 min | copy, DNS, TCP, TLS, request, load balancer, database, CDN
{ip} How a name becomes a number | 2 min | resolver, root, .com, owner, TTL
{app} TCP or UDP for a video call, and for a payment | 1 min | handshake, sent again, late data
{eth} The lock in the browser | 2 min | listen, certificate, authority, key pair, shared key
{good} The load balancer | 2 min | fewest open, health check, layer 7, two of them
::

## Which code does the server answer?
::cells Say the number. The answers are at the end of this page
row Good or bad?: new order made:ok, no such page:warm, not logged in:warm, not allowed:warm
row Whose fault?: too many requests:warm, my program broke:hot, copy still good:ok, seat already taken:warm
::

## Fill in the gaps
::flow The way of one request. What stands at the question marks?
User:c@0,1 | 1?:bad@1,0 | 2?:bad@1,1 | 3?:bad@1,2
App server 1:s@2,0 | App server 2:s@2,1 | 4?:bad@2,2
User > 1?: shop.example.com?
User > 2?: GET /cart
User > 3?: photo 7
2? > App server 1
2? > App server 2
3? > 4?: only if it has no copy
::

## True or false?
Say it with one reason, then look.

::steps Six sentences
"With UDP lost packets are sent again" | True or false?
"The load balancer can read the path when it works on layer 7" | True or false?
"A long TTL makes it easy to move to a new server quickly" | True or false?
"HTTPS hides the name of the site from my internet company" | True or false?
"The database needs a public address, so that the app servers find it" | True or false?
"Anycast means: the same address in many cities" | True or false?
::

## The words they use
Interviewers use the official names. Cover the simple words with your hand, and explain each name yourself.

::stack The words of day 2
cols: They say | In simple words
{plain} **Resolver, TTL** | The helper that asks for you, and how long an answer is good
{plain} **Handshake** | The messages that open a line
{plain} **Symmetric, asymmetric** | One shared key, or a pair of keys
{plain} **TLS termination** | The place where the lock ends, mostly the load balancer
{plain} **Round robin, least connections** | Taking turns, or the server with the fewest open requests
{plain} **Health check, draining** | "Are you well?", and letting a server finish before it goes
{plain} **Sticky sessions** | The same user always goes to the same server
{plain} **Reverse proxy, API gateway** | A helper in front of your servers, and one that also knows the API
{plain} **Edge, origin** | The copy near the user, and the place where the file really lives
::

## If something was missing
::stack Read only this again
cols: You got stuck at | Read again
{plain} Addresses, ports, private and public | [Addresses and ports](addresses.html)
{plain} Handshake, lost packets, UDP | [TCP and UDP](tcp-udp.html)
{plain} Who asks whom for the number | [DNS](dns.html)
{plain} Methods and codes | [HTTP](http.html)
{plain} Certificate, keys | [HTTPS](https.html)
{plain} Choosing, health checks, layer 4 and 7 | [The load balancer](load-balancer.html)
{plain} Hit, miss, new file names | [CDN](cdn.html)
::

**The codes:** 201, 404, 401, 403, then 429, 500, 304, 409.

**The gaps:** 1 DNS, 2 load balancer, 3 CDN, 4 the origin (your file storage or your servers).

**True or false:** False (that is TCP). True. False (a short one does). False (the name stays visible). False (a private one is enough, and safer). True.

!! DNS chooses the region, the load balancer chooses the server.
!! Most of a first visit is round trips: TCP one, TLS one, question and answer one.
!! Only the front door has a public address. Everything behind it is private.

?? What does the port find?
The program on the machine. The IP address finds the machine.
?? What are the three messages of the TCP handshake?
SYN, SYN-ACK, ACK.
?? What does a TTL of 300 mean on a DNS answer?
Everybody may remember the answer for 300 seconds and must then ask again.
?? PUT or PATCH to change only a phone number?
PATCH. PUT replaces everything, and what you do not send is gone.
?? What is the difference between 401 and 403?
401: I do not know who you are. 403: I know you, but you may not.
?? Which way of choosing a server is good when some requests take ten seconds?
The one with the fewest open requests.
?? Why must there be two load balancers?
One alone would be a single point of failure in front of all servers.
?? What does the CDN do on a miss?
It fetches the file from the origin, keeps a copy and gives it to the user.
?? How do you deliver a private photo through a CDN?
With a signed link that is only good for a short time.
?? From day 1: 100 million photo views a day. Per second, and at the peak?
About 1,000 per second, about 3,000 at the peak.
