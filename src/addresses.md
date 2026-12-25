title: Addresses and ports: the right machine, the right program
sum: Every machine has a number, every program on it has a door. How a packet finds its way, and why your database must not be reachable from outside.
words: ip address ipv4 ipv6 port socket nat private public subnet vpc packet router hop osi model layers layer 4 layer 7 encapsulation firewall
---
When you send a parcel, you write two things on it: the address of the house, and the name on the door. In a network it is the same. The **IP address** finds the machine. The **port** finds the program on that machine.

::flow The IP address is the house, the port is the door
Request to 93.184.216.34, port 443:t@0,1
Machine 93.184.216.34:hl@1,1
Web server on 443:s@2,0 | Database on 5432:db@2,1 | Remote login on 22:s@2,2
Request to 93.184.216.34, port 443 > Machine 93.184.216.34
Machine 93.184.216.34 => Web server on 443: door 443
Machine 93.184.216.34 -- Database on 5432
Machine 93.184.216.34 -- Remote login on 22
::

A port is just a number from 0 to 65,535. Some are known to everybody: websites wait on **443** (and on 80 without the lock), DNS on 53. Address and port are written together like this: `93.184.216.34:443`.

## What the number looks like
::cells 192.168.1.10 is really 32 ones and zeros
row You see: 192:cool, 168:cool, 1:cool, 10:warm
row The machine sees: 11000000:cool, 10101000:cool, 00000001:cool, 00001010:warm
brace 0-3: 4 parts × 8 bits = 32 bits
::

This old kind is called **IPv4**. 32 bits give about 4.3 billion addresses, and there are more phones, laptops and servers than that. So there are two answers: a longer kind with 128 bits (**IPv6**, it looks like `2001:db8::1`), and a trick to share the old ones. Both are in use today.

## The trick: one address for a whole home
There are two sorts of addresses. A **public** address exists only once in the world. A **private** address (it begins with `10.` or `192.168.`, for example) has a meaning only inside one home or one company. Your laptop and the laptop of your friend can both be 192.168.1.10 without any problem.

Your home has only one public address. The router at home rewrites each parcel on its way out, and writes down who sent it. This is called **NAT**.

::seq The router rewrites the address, and its note leads the answer back
Laptop^192.168.1.10 | Router^203.0.113.5 | Website^93.184.216.34
0>1: from 192.168.1.10, port 51000
1: note: my port 6001 is the laptop
1=>2: from 203.0.113.5, port 6001 || the website only ever sees the router
2=>1: answer to 203.0.113.5, port 6001
1: look up 6001 in my notes
1>0: answer to 192.168.1.10, port 51000
::

Nobody outside can **start** a talk with your laptop, because the router has no note for that. Keep this in mind: it is why a phone must always call the server first, and why "the server sends news to the phone" is a topic of its own (tomorrow).

## The data travels in small packets
A photo is not sent in one piece. It is cut into **packets** of at most about 1,500 bytes. Each packet carries the address of the sender and of the receiver. Between the networks stand **routers**. Each one reads the address and hands the packet one step nearer. Such a step is called a **hop**.

::flow A packet crosses several networks, one hop at a time
Your laptop:c@0,0 | Home router:s@1,0 | Internet company:x@2,0
Server:hl@0,1 | Data centre router:s@1,1 | Big network:x@2,1
Your laptop > Home router: hop 1
Home router > Internet company: hop 2
Internet company > Big network: hop 3
Big network > Data centre router: hop 4
Data centre router > Server: hop 5
::

The packets may take different ways. Some get lost, and some overtake others. Who repairs that? This is the next lesson.

## Each layer has one job
Sending a message far away is a big job, so it is split into layers. Each layer does one thing and does not care how the others work.

::stack The layers, from your program down to the cable
cols: Layer | Its one job | Speaks | The address it uses
{app} **7. Application** | What the message means | HTTP, DNS | a name, such as shop.example.com
{tcp} **4. Transport** | From program to program | TCP, UDP | a port, such as 443
{ip} **3. Network** | From machine to machine, around the world | IP | an IP address
{eth} **2. Link** | Only to the next machine | Wi-Fi, Ethernet | the number of a network card
{bits0} **1. Physical** | Ones and zeros as light, current or radio | cable, radio | none
::

(The numbers come from an old model with seven layers. Nobody uses 5 and 6 any more. But people still say "layer 4" and "layer 7", so remember these two.)

On the way out, each layer puts its own label in front, like a letter in an envelope in a bag. On the other side the labels come off again, one by one.

::wrap The same message, one label more on each layer
7. Application | GET /shoes:app
4. Transport | TCP header^ports 51000 to 443:tcp, GET /shoes:app
3. Network | IP header^from 10.0.0.5 to 93.184.216.34:ip, TCP header:tcp, GET /shoes:app
2. Link | Ethernet header^MAC to MAC:eth, IP header:ip, TCP header:tcp, GET /shoes:app, check:eth
::

Not everybody on the way opens the whole parcel. Each one reads only as far as needed:

::stack Who looks how deep?
cols: Machine | Reads | So it can decide by
{ip} Router | the IP label | where the machine stands
{tcp} "Layer 4" load balancer | also the port | which program is meant
{app} "Layer 7" load balancer, app server | the message itself | "this is GET /photos, and it is Anna"
::

## What this means for your design
Give a public address only to the part that must talk to the world. Everything else gets private addresses, and then nobody on the internet can even send it a packet.

::flow Only the front door has a public address
Internet:x@0,0 | Load balancer:lb@1,0
App servers:s@2,0 | Database:db@3,0
zone Private addresses@2,0,3,0
Internet +> Load balancer: port 443
Load balancer > App servers
App servers > Database
::

Around each machine stands a guard with a list: who may come in, through which door? This guard is a **firewall**. The good rule for a database: only the app servers may come in, and nobody else.

## The official words
| They say | It means |
| **Socket** | One end of a line: address and port |
| **Subnet, CIDR** | One block of addresses, written like 10.0.1.0/24 |
| **OSI model** | The same layers, counted as seven |
| **Encapsulation** | Each layer puts its own wrapping around |

!! Only the load balancer gets a public address. App servers and database stay in a private network.
!! The IP address finds the machine, the port finds the program on it.
!! Layer 4 sees addresses and ports. Layer 7 can read the request itself.

?? What do the two parts of 93.184.216.34:443 mean?
The number before the colon finds the machine, 443 finds the program: the web server.
?? Two people at home open the same website at the same moment. How does the router know whose answer is whose?
By the port. It gave each talk its own port outside, and wrote that down.
?? Why can a server not simply start a talk with your phone?
Your phone has a private address behind a router. The router lets answers in, but it has no note for a stranger who starts.
?? Which machine reads deeper: a router or a layer 7 load balancer?
The load balancer. It reads the whole request, the router only the IP address.
?? Why should the database have only a private address?
Then nobody on the internet can reach it at all. Only the app servers inside can.
