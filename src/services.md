title: Microservices, or one program?
sum: The honest comparison between one large program and many small services, how services talk to each other, and what the front door does.
words: microservices monolith modular monolith api gateway event-driven event driven orchestration choreography service discovery own data
---
In many design answers you see twenty small boxes: order service, payment service, user service. Is that always better? No. And an interviewer is happy to hear a reason instead of a fashion.

::flow One program with everything inside (a monolith)
Users:c@0,1 | Web pages:s@1,1 | Orders:s@2,0 | Database:db@3,1
Payments:s@2,1
Stock:s@2,2
Users > Web pages
Web pages > Orders
Web pages > Payments
Web pages > Stock
Orders > Database
Payments > Database
Stock > Database
zone One program@1,0,2,2
::

::flow Several small programs, each with its own data (microservices)
Users:c@0,1 | API gateway:lb@1,1
Orders:s@2,0 | Orders data:db@3,0
Payments:s@2,1 | Payments data:db@3,1
Stock:s@2,2 | Stock data:db@3,2
Users > API gateway
API gateway > Orders
API gateway > Payments
API gateway > Stock
Orders > Orders data
Payments > Payments data
Stock > Stock data
::

::stack The honest comparison. Green: one program is better. Blue: many services are better
cols: | Monolith | Microservices
{good} Beginning | Quick and simple | Much to set up first
{good} One function calls another | In a billionth of a second, never lost | Over the network: 1 ms, can fail
{good} A transaction over orders and payments | One COMMIT | Hard, you see it on day 11
{good} Finding a mistake | One log | Search in ten services
{tcp} 200 developers | In each other's way | Each team works alone
{tcp} Bringing out a change | Everything together | Only this one service
{tcp} Growing | Everything grows together | Only the busy part grows
{tcp} One part crashes | May pull everything down | The others go on
::

So the honest rule: **begin with one program.** Give it clear walls inside. Take a part out when it has a good reason: it needs many more machines than the rest, or a team of its own.

> tip: What to say|"I draw services by task, so that you can see the borders. In a small company I would first build this as one program." Two sentences, and nobody can say that you follow a fashion.

## Each service owns its data
The most common mistake: two services read and write the same tables. Then nobody can change a table without breaking the other one. The right way:

::flow Right: ask through the API, or listen to events
Delivery:s@0,0 | Orders:hl@1,0 | Orders data:db@2,0
Own copy:db@0,1 | Events:q@1,1
Delivery > Orders: ask: GET /orders/7
Orders > Orders data
Orders > Events: "order 7 was paid"
Events > Own copy: keep what I need
::

## Two ways to talk
::stack Two ways to talk
cols: | Ask (HTTP, gRPC) | Tell (events, queue)
{plain} Feels like | A phone call | A letter
{plain} The other side is down | You are stuck too | The letter waits
{plain} Answer | At once | Later or never
{plain} Following what happens | Easy | Harder
{good} Good for | "What does it cost?" | "This has happened"
::

In one sentence: **ask** when you need the answer now. **Tell** when something has happened and others may care. (A system that is built mostly on telling is called **event-driven**.) With "tell", a neighbour may even be down for an hour:

::lanes Email is down, the shop goes on
x: 10:00, 10:20, 10:40, 11:00, 11:20
lane Orders :: 0-4 takes orders all the time:ok
lane Email :: 0-1 sends:ok; 1-2.6 down:hot; 2.6-3.4 catches up:warm; 3.4-4 sends:ok
::

### A long way through many services
An order needs stock, payment and shipping. Who keeps the overview? Either each one reacts to the one before, or one leader tells everybody.

::flow One leader tells everybody (orchestration)
Order service:hl@1,0
Stock:s@0,1 | Payment:s@1,1 | Shipping:s@2,1
Order service > Stock: 1
Order service > Payment: 2
Order service > Shipping: 3
::

For two or three steps "each one reacts" is fine. For long ways with money take a leader: then you see in one place how far each order is.

## The front door
The phone should not know twenty addresses. So there is one door in front, the **API gateway**. You met it at the rate limiter.

::steps What the gateway does, in this order
Unpack | End the encryption (TLS)
Who are you? | Check the token. Wrong: **401**, and the services never see it
Not too much? | Count the requests. Too many: **429**
Where to? | Look at the path and the method
Pass on | Add who it is and a number for this request, then call the service
Give back | Remove internal things, add headers, note the time
::

How does the gateway know where a service lives? Each server writes its address into a common list when it starts, and it is taken off the list when it dies. This is called **service discovery**.

And when one service is down, the page still comes, with a hole in it. You know this from the last lesson.

## The official words
| They say | It means |
| **Modular monolith** | One program with clean rooms inside |
| **Choreography, orchestration** | Each reacts to the news, or one conductor tells them |
| **Bounded context** | One area in which each word has one meaning |

!! I begin with one program with clear walls inside, and take a part out when it has a reason.
!! Each service owns its data. The others ask it, or listen to its events.
!! I ask when I need the answer now. I tell when something has happened.

?? Name two reasons for small services, and two against them.
For: many teams work alone, only the busy part grows. Against: calls go over the network and can fail, and one transaction over two services is hard.
?? Why should two services not share the same tables?
Nobody could change a table without breaking the other one.
?? Ask or tell: "Order 7 was paid"?
Tell. It has happened, and the warehouse, the email and the statistics may care.
?? What does an API gateway do?
One address for the phone. It checks who you are, counts requests, and passes the call to the right service.
?? The review service is down. What does the product page show?
Everything except the reviews.
