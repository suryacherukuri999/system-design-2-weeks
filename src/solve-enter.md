title: The answer: in one minute, and in ten
sum: The complete answer to "What happens when you press Enter?". First short, then each station with one level more, the times, and the questions they ask afterwards.
words: what happens when you type url press enter full answer model answer second visit debugging slow page
---
Say it in two rounds. The first round shows that you know the whole way. The second round shows that you understand it.

## Round one: one minute
> tip: Say this|"The browser takes the address apart and looks whether it still has a fresh copy. If not, it asks DNS for the number of the server. It opens a TCP connection and locks it with TLS. Then it sends an HTTP request. In the data centre a load balancer gives the request to one of the app servers. This one looks into the cache or the database and builds the answer. The browser gets the page, draws it, and loads the photos and scripts, mostly from a CDN nearby. Shall I go deeper somewhere?"

That is all. Look at the clock: less than a minute, and every station is in it.

::flow The picture for it
Browser:c@0,1 | DNS:s@1,0 | Load balancer:lb@1,1 | CDN:cache@1,2
App servers:s@2,1 | Cache:cache@3,0 | Database:db@3,1
Browser > DNS: 1. number?
Browser > Load balancer: 2. GET
Browser > CDN: 4. photos
Load balancer > App servers
App servers > Cache: 3a. first
App servers > Database: 3b. then
::

## Round two: one level deeper
### Before anything leaves the computer
The best trip is the one that is not made. So the browser looks at home first.

::flow Three questions at home, before the network is used
Enter:t@0,0
A fresh copy of the page?:s@1,0 | Show it at once:ok@2,0
An open line to the shop?:s@1,1 | Ask on this line:ok@2,1
Is the number still known?:s@1,2 | Open a line:ok@2,2
Ask DNS:hl@1,3
Enter > A fresh copy of the page?
A fresh copy of the page? +> Show it at once: yes
A fresh copy of the page? > An open line to the shop?: no
An open line to the shop? +> Ask on this line: yes
An open line to the shop? > Is the number still known?: no
Is the number still known? +> Open a line: yes
Is the number still known? > Ask DNS: no
::

### The number: DNS
"My computer asks the resolver, usually the one of the internet company. If it does not know the answer, it asks the root, then the server for .com, then the server of the owner. The answer has a TTL, and everybody on the way remembers it that long."

### The line and the lock: TCP and TLS
"TCP needs three short messages, so one round trip. TLS 1.3 needs one more. The server shows its certificate, the browser checks the name, the date and the signature, and both agree on a secret key."

### The question and the work
"The request comes to the load balancer. It takes a healthy app server that has little to do. This one looks into the cache first, and asks the database only for what is missing there."

::seq From the front door to the database and back
Browser | Load balancer | App server | Cache | Database
0=>1: GET /shoes
1: the lock ends here
1>2: GET /shoes
2>3: who is this? shoes?
3>2: Anna. No shoes here
2>4: the newest shoes?
4>2: 20 rows
2~>3: keep for 60 s
2>1: 200 OK, the page
1=>0: 200 OK, the page
::

### The answer and the drawing
"The first answer is only the HTML. The browser finds links in it to styles, scripts and photos, and asks for those too, many at the same time. Most of them come from the CDN. When the styles are there, it draws. When the scripts are there, the buttons work."

## The times
Say 80 ms for each round trip to the data centre, 20 ms for DNS, and 50 ms of work on the server.

::lanes A first visit, until the page text is there
x: 0, 50 ms, 100 ms, 150 ms, 200 ms, 250 ms, 300 ms, 350 ms
lane DNS :: 0-0.4 :warm
lane TCP :: 0.4-2 hello:warm
lane TLS :: 2-3.6 lock:warm
lane Ask :: 3.6-4.4 ask:cool
lane Server :: 4.4-5.4 work:ok
lane Answer :: 5.4-6.2 back:cool
::

20 + 80 + 80 + 40 + 50 + 40 = **310 ms**. Only 50 of them are work.

::bars The same page, three times
First visit | 310 ms | 310 | hot
A second click, the line is still open | 130 ms | 130
The page is in the CDN nearby, line open (10 ms away) | 10 ms | 10 | good
::

## What they ask next
### "The page is slow. How do you find out why?"
"I do not guess. I look which station is slow." In every browser there is a tool that shows the time of each station.

::stack The time is lost here, so look there
cols: Slow station | What it often is | What helps
{ip} Name to number | TTL too short, slow DNS company | longer TTL, better company
{tcp} Line and lock | users far away, lines not kept open | CDN, keep lines open
{hot} Waiting for the first byte | the server works too long | a cache, quicker questions to the database, slow work into a queue
{app} Loading | files too large, too many | smaller photos, CDN
{eth} Drawing | too much script | less script, load it later
::

### "One of the app servers dies right now. What do I notice?"
"Perhaps one error. Requests that were just on this server are lost. The health checks notice it after some seconds, and nobody is sent there any more. If I press again, I land on another server. I am still logged in, because the login does not lie on the server but in the shared store."

### "And if the whole data centre is gone?"
"Then DNS or anycast must send people to another one. With DNS it takes as long as the TTL. For that, the data must already be there, so there must be copies of the database in the second place."

### "Which part would you make quicker first?"
"Distance. Five of the six pieces are only travelling. With a CDN near the user, the hello for TCP and TLS costs 10 ms and not 80."

## Compare with your sheet
::stack Give yourself one point for each line
cols: Did you say it? | It shows
{good} First the whole way, then the details | you can order your thoughts
{good} Copies: the browser, DNS, the CDN, the cache | you know why the second visit is quick
{good} Load balancer and several app servers | you think of large systems
{good} A number for at least three stations | you can do rough sums
{good} "Where shall I go deeper?" | you talk with them, not at them
::

Three or more? Very good for the second day. Say round one again tomorrow while you brush your teeth.

!! The browser looks at home first, then DNS, TCP, TLS, the request, the work in the data centre, the answer, the drawing.
!! On a first visit most of the time is round trips. So I keep lines open and bring copies near.
!! When a page is slow, I look which station is slow before I change anything.

?? What does the browser check before it asks DNS?
Whether it has a fresh copy, an open line to the site, or still knows the number.
?? How many round trips does a first HTTPS visit need until the first byte, without DNS?
Three: one for TCP, one for TLS 1.3, one for the question and answer.
?? Where does the lock end in this design?
At the load balancer. It must read the path and the cookie to choose well.
?? Why is a second click so much quicker?
Number, line and lock are still there. Only the question and the answer travel.
?? You wait long for the first byte, but everything else is quick. Where do you look?
At the server: a slow query in the database, a missing cache, or too much work in the request.
