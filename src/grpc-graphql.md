title: gRPC and GraphQL: when REST is not the best
sum: REST asks for things. GraphQL asks for exactly the fields of one screen. gRPC calls a function on another machine. When to take which, in one sentence each.
words: grpc graphql protobuf protocol buffers over-fetching under-fetching n+1 resolver dataloader streaming schema stub api styles comparison rpc
---
REST is right most of the time. Two other styles come up in interviews, and you should be able to say in one sentence when they are better.

::stack Three ways to ask
cols: Style | The idea | Take it for
{app} **REST** | Things have addresses | Public APIs, simple apps. The normal choice
{ip} **GraphQL** | The client lists exactly the fields it wants | Many different screens
{tcp} **gRPC** | Call a function on another machine | Between your own services
::

## GraphQL: one question for one screen
The start page of an app needs the name of the user and the titles of two posts. With REST that is too much data (**over-fetching**) and too many trips:

::seq With REST: too much, and too many trips
Phone | REST API
0>1: GET /users/7
1>0: name, email, birthday, address, 20 more fields || I only needed the name!
0>1: GET /users/7/posts
1>0: title, full text, tags, likes of every post || I only needed two titles!
::

With GraphQL the app writes down what it wants, and gets exactly that:

::seq With GraphQL: one trip, only what was asked
Phone | GraphQL API
0>1: { user(id: 7) { name posts(last: 2) { title } } }
1+>0: {"user": {"name": "Anna", "posts": [{"title": "Rome"}, {"title": "Snow"}]}}
::

::bars What travels to show "order 42, Anna, 30 dollars"
REST: whole order + whole customer | 2 requests, 4,000 bytes | 4000 | hot
GraphQL: three fields | 1 request, 60 bytes | 60 | good
::

For a phone in a bad network this is a real gain. And the people who build the app can add a field to a screen without asking the people who build the server.

### The price: careless questions
On the server, each field has a small function that fetches it. Look what happens when a list of three posts also wants the writer of each post:

::seq The slow way: 1 question for the list, then 1 for each post
GraphQL server | Database
0>1: the last 3 posts?
1>0: 3 posts
0=>1: who is user 7?
0=>1: who is user 4?
0=>1: who is user 7?
::

With 100 posts it is 101 questions to the database. This is the famous **N + 1 problem**. (It happens with other tools too, whenever somebody asks the database inside a loop.) The cure: first collect all the numbers, then ask once.

::seq The quick way: 2 questions
GraphQL server | Database
0>1: the last 3 posts?
1>0: 3 posts
0: collect the numbers: 7, 4, 7
0+>1: who are users 7 and 4?
1>0: both users at once
::

Two more prices: a stranger can write a question that is far too large, so you must limit depth and size. And because all questions go to one address with POST, a CDN cannot simply keep the answers.

## gRPC: a function on another machine
Inside your data centre, services talk to each other thousands of times per second. Nobody needs to read these messages. They should be small and quick. With **gRPC** you write one contract, and a tool makes the code for both sides:

::flow One contract, code for both sides
orders.proto:hl@1,0
Generator:s@1,1
Client code in Python:ok@0,2 | Server code in Go:ok@2,2
orders.proto > Generator
Generator > Client code in Python
Generator > Server code in Go
::

For your program it looks like calling a function of its own. The data travels as a few bytes and not as text. This compact form is called **Protobuf**.

::bars The same small order, in two forms
JSON, as text | 28 bytes | 28 | hot
Protobuf, as numbers | 8 bytes | 8 | good
::

More good things: it runs on HTTP/2, so many calls share one line. Both sides can send a whole stream of messages. And each call carries a time limit that is passed on to the next service.

The price: browsers cannot speak it directly, people cannot read it, and a simple load balancer on layer 4 sends all calls of a line to the same server. So you take one on layer 7.

## All three in one system
::flow Outside easy to use, inside quick
Phone app:c@0,0 | Browser:c@0,1 | Another company:x@0,2
API gateway:lb@1,1
Orders service:s@2,0 | Payments service:s@2,1 | Users service:s@2,2
Phone app > API gateway: GraphQL
Browser > API gateway: GraphQL
Another company > API gateway: REST
API gateway > Orders service: gRPC
API gateway > Payments service: gRPC
API gateway > Users service: gRPC
::

## What to say in the interview
::flow Two questions are enough
Who calls?:hl@0,0
My own services:s@1,0 | gRPC:ok@2,0
Apps and strangers:s@1,1 | Do many screens need different fields?:s@2,1
GraphQL:ok@2,2 | REST:ok@1,2
Who calls? > My own services
Who calls? > Apps and strangers
My own services +> gRPC
Apps and strangers > Do many screens need different fields?
Do many screens need different fields? +> GraphQL: yes
Do many screens need different fields? +> REST: no
::

Unless there is a strong reason, say: "I take REST for the outside. It is simple and everybody can use it. Between my services I would use gRPC." Then go on. Nobody wants to spend ten minutes here.

## The official words
| They say | It means |
| **RPC (remote procedure call)** | Calling a function on another machine |
| **Protocol Buffers** | The small packed form that gRPC sends |
| **Over fetching, under fetching** | More than you need, or too little so you ask again |
| **Resolver** | The function that gets one field in GraphQL |
| **N+1 problem (DataLoader)** | One question for each line of a list, and the helper that joins them |

!! REST for the outside, gRPC between my own services, GraphQL when many screens need different fields.
!! GraphQL saves trips, but I must watch the N + 1 problem and limit large questions.
!! gRPC sends small binary messages over HTTP/2 and has a strict contract for both sides.

?? Which problem does GraphQL solve?
Too much data and too many trips: the client names the exact fields and gets them in one answer.
?? What is the N + 1 problem?
One question for a list, and then one more for each row in it. Collect the numbers and ask once.
?? Why is gRPC good between services?
Small messages, quick to read for machines, many calls on one line, and a strict contract.
?? Why not gRPC for a public API?
Browsers do not speak it directly, and people cannot read or test it easily.
?? Why can a CDN not simply keep GraphQL answers?
All questions go to one address with POST, and each one can be different.
