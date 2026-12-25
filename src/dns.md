title: DNS: from a name to a number
sum: You know the name, the network needs the number. How the number is found, why the answer is remembered, and how DNS sends people to the nearest data centre.
words: dns domain name system resolver recursive iterative root tld authoritative ttl cache a record cname record geo dns failover
---
People remember names such as `shop.example.com`. Networks deliver to numbers such as `93.184.216.34`. **DNS** is the phone book in between. Nobody has the whole book. It is cut into millions of small pieces, and each owner looks after their own piece.

## Read a name from right to left
::cells The biggest step is on the right
row Name: shop:ok, example:warm, com:cool, (root):dim
brace 0: one machine or service
brace 1: the owner's name
brace 2: the ending (TLD)
brace 3: an invisible dot at the end
::

The part at the end, such as `.com`, `.org` or `.in`, is the **top-level domain**. For each one there is a company that knows who owns which name below it.

## Who helps to find it
::stack Who takes part when a name is looked up
cols: Helper | What it knows | Who runs it
{app} **Resolver** | Nothing by itself. It goes and asks for you, and remembers | Your internet company, or 8.8.8.8 and 1.1.1.1
{tcp} **Root server** | Who is in charge of .com, .org, .in | Twelve organisations, more than 1,500 places in the world
{ip} **Server for .com** | Who is in charge of `example.com` | One company per ending
{eth} **Server of the owner** | The real answer: 93.184.216.34 | The owner, often through a DNS company
::

## One full lookup
::flow Your computer asks one time. The resolver does the walking
Your computer:c@0,1 | Resolver:hl@1,1
Root server:x@2,0 | .com server:x@2,1 | Owner's server:x@2,2
Your computer => Resolver: 1. recursive
Resolver <> Root server: 2. "ask .com"
Resolver <> .com server: 3. "ask example.com"
Resolver <> Owner's server: 4. "93.184.216.34"
Resolver +> Your computer: 5. final answer
::

Two kinds of questions are in this picture, and people like to ask about them:
- Your computer says: "Get me the final answer." The resolver does all the work. This is a **recursive** question.
- The resolver says: "Tell me the best you know." It gets "ask that one" and walks on by itself. These are **iterative** questions.

> ex: At the reception of a big office|Recursive: you ask at the desk for Cara, they make three calls and tell you "room 412". Iterative: they say "ask on floor 4", there you hear "ask the finance team", and you walk yourself.

## Most of the time nobody has to walk
A full walk takes 50 to 200 ms. So everybody on the way remembers the answer for a while.

::steps Where the answer may already be waiting, in this order
The browser | Its own small list | 0 ms
The computer itself | One list for all its programs | 0 ms
The router at home | Shared by the whole home | 1 ms
The resolver | Shared by thousands of people, so famous names are nearly always here | 5 to 20 ms
The full walk | Only if nobody had it: root, .com, server of the owner | 50 to 200 ms
::

How long may they remember it? The owner of the name writes that on the answer, in seconds: the **TTL** (time to live).

::lanes A TTL of 300 seconds
x: 0 s, 100 s, 200 s, 300 s, 400 s, 500 s
lane Resolver's copy :: 0-3 copy is good, answers at once:ok; 3-4 ask again:hot; 4-5 new copy:ok
mark 0: first lookup
mark 3: TTL is over
::

::stack A long TTL or a short one?
cols: | Long, for example a day | Short, for example a minute
{plain} Speed | Nearly always from memory | More real lookups
{plain} You move to a new server | Some people use the old address for a day | Everybody has the new one after a minute
{plain} Your DNS company is down | Many people still have the answer | Trouble begins after a minute
::

> tip: Before you move to a new server|One day before, make the TTL short (60 seconds). Then change the address. When all is well, make it long again.

## What is written in the book
The owner keeps a list of lines, called **records**. Three are enough for the interview:

::stack Three kinds of records
cols: Record | Says | Example
{tcp} **A** (AAAA for the long numbers) | This name has this number | shop.example.com is 93.184.216.34
{ip} **CNAME** | This name is only another name for that one | img.example.com is a7.some-cdn.net
{eth} **NS** | These servers know everything about this name | ns1.example.com
::

A CNAME is how a CDN comes into play: your name for photos points to a name of the CDN company, and from then on **they** decide which number the user gets.

## DNS can choose the place
The same question can get different answers. So DNS can send each person to the data centre that is near.

::flow The same name, a different answer for each person
Person in France:c@0,0 | Person in India:c@0,1
DNS server:hl@1,0
Paris 192.0.2.1:s@2,0 | Mumbai 198.51.100.1:s@2,1
Person in France > DNS server: shop?
Person in India > DNS server: shop?
DNS server +> Paris 192.0.2.1: for France
DNS server +> Mumbai 198.51.100.1: for India
::

It can also stop giving out the number of a data centre that is dead. But this is slow, because the old answer still sits in many memories.

::lanes A server dies at minute 0. Who leads people away from it?
x: 0, 1 min, 2 min, 3 min, 4 min, 5 min
lane Load balancer :: 0-0.3 :hot; 0.3-5 after some seconds everybody goes to healthy servers:ok
lane DNS with TTL 5 min :: 0-5 for up to 5 minutes, some people still go to the dead one:hot
::

So the rule is: **DNS chooses the region, the load balancer chooses the server.**

## The official words
| They say | It means |
| **Authoritative server** | It holds the true entries of a name |
| **A, AAAA, CNAME, MX** | Address, long address, other name, mail machine |
| **GeoDNS** | Each user gets a near address |
| **DNS failover** | A dead address is no longer given out |

!! From the phone to the resolver the question is recursive. From the resolver onwards it is iterative.
!! The TTL is a trade: long is quick and safe when DNS is down, short lets me move quickly.
!! I use DNS to choose the region, and a load balancer for quick changes inside it, because DNS answers stay in many memories.

?? Which servers does the resolver ask, in which order?
First the root (it knows who looks after .com), then the server for .com, then the server of the owner, which has the number.
?? What is the difference between a recursive and an iterative question?
Recursive: the one who is asked must bring the final answer. Iterative: they may say "ask that one", and the asker walks on.
?? You changed the number, but some people still land on the old server. Why?
Their computer or their resolver still remembers the old answer, until the TTL is over.
?? What does a CNAME record say?
This name is only another name for that name. The number must then be looked up there.
?? Why is DNS not enough when one server dies?
Many computers remember the old number for minutes. A load balancer notices within seconds.
