title: A full mock interview: food delivery
sum: A question that you have never practised. You see how old friends hide inside it, and what a good candidate does when they forget something or get stuck.
words: mock interview food delivery doordash uber eats dialogue stuck unknown question courier example
---
You have not designed this one in the last two weeks, and that is why it is here. Perhaps you will hear a question that you do not know. The person in this talk does not know it either. They forget something important, and later they get stuck. Watch what they do then.

> ex: How to use this page|As before: cover the answers and say your own first. At the two difficult moments stop for a full minute, and think of what you would do.

## Minutes 0 to 5: asking
> note: Interviewer|"Design a service that delivers food from restaurants, like DoorDash or Uber Eats."

> tip: You|"I have used such an app, but I have never thought about how it works inside. So let me first say what it does for people. A guest chooses a restaurant, orders and pays. The restaurant says yes and cooks. A courier picks up the food and brings it, and the guest can follow them on the map. Is that the heart of it?"

> note: Interviewer|"Yes, exactly."

> tip: You|"Then I leave out reviews, coupons, and orders for tomorrow. Which part interests you most?"

> note: Interviewer|"The order. From the button to the door."

> tip: You|"How many orders, and in how many countries?"

> note: Interviewer|"Two million a day, one country."

> tip: You|"And the worst thing that can happen is probably an order that is paid and then forgotten."

> note: Interviewer|"Yes. That must not happen."

::stack Three people, one order
cols: Who | What they need
{plain} Guest | Order, pay, see where the food is
{plain} Restaurant | Hear of every order at once, say yes or no
{plain} Courier | One clear job at a time
{hot} The rule | A paid order is never forgotten
::

> tip: You|"Before I calculate, let me look for things that I know. This is a ride service with a kitchen in the middle."

::stack Old friends inside a new question
cols: What is in it | Where you know it from
{ip} Restaurants near Anna | Places nearby, day 10
{tcp} One courier for one order | Uber, day 10
{hot} Reserve the money, take it later | Payments, day 11
{eth} "No answer after three minutes" | Alarm clocks, day 13
{app} Follow the courier on the map | Open lines, day 8
::

> warn: Did you notice?|This minute decides the whole talk. "I have never seen this" becomes "I know four fifths of it". Do it with every unknown question: is there something live, a place, a list for many people, large files, money, a clock?

## Minutes 5 to 8: rough numbers
> tip: You|"Two million a day are 20 per second. But people are hungry at the same time, at noon and in the evening. So here I do not take times 3, I take times 5."

::plot Everybody is hungry at the same time
x: hour of the day
y: orders per second
xt: 0, 6, 12, 18, 24
yt: 0, 50, 100
line : 0 4, 3 1, 6 1, 9 6, 11 22, 12.5 72, 14 26, 16 14, 18 46, 19.5 100, 21 44, 24 4
mark 12.5 72 al: lunch
mark 19.5 100 l: dinner
::

::steps Few orders, many positions
Orders at dinner time | 2 million / 100,000 × 5 | 100 per second
Changes | each order changes about 6 times | 600 writes per second
Positions | 100,000 couriers, one every 5 seconds | 20,000 per second
Space | 2 million × 2 KB | 4 GB a day, 1.5 TB a year
::

> tip: You|"So the orders are small and must be right. One SQL database is enough. The positions are many, and only the newest one counts. They go into memory. I keep these two apart."

## Minutes 8 to 12: calls and tables
::note Four calls
POST /orders { "restaurant": 40, "dishes": [12, 12], "key": "K7" } || 201: order 60, "placed". The phone makes the key, against double orders
POST /orders/60/state { "state": "accepted" } || from the restaurant or the courier, only allowed steps
GET /orders/60/live || stays open, and the server sends news
PUT /me/place { "lat": 41.90, "lon": 12.47 } || the courier, every 5 seconds
::

::tables Two tables
[orders] id, guest, restaurant, courier, state
60, 1, 40, -, placed !hot
59, 8, 41, 9, on the way !ok
[items] order, dish, count, price
60, Margherita, 2, 11.00
59, Soup, 1, 6.50
::

> note: Interviewer|"The price stands in the menu. Why do you write it into the order again?"

> tip: You|"The menu can change tomorrow. The bill of today must stay as it is. And the server takes the price from its own menu. I would never believe a price that comes from a phone."

## Minutes 12 to 25: the drawing
> tip: You|"The most important thing is the life of an order. It may move only along these arrows."

::flow The life of an order
placed:s@0,0 | accepted:s@1,0 | ready:s@2,0
refused:x@0,1 | delivered:ok@1,1 | on the way:s@2,1
placed > accepted: restaurant: yes
accepted > ready: cooked
ready > on the way: picked up
on the way > delivered: at the door
placed => refused: no
::

> tip: You|"Every arrow is one conditional UPDATE in the database, and in the same transaction a row in the outbox. So each step is saved, and the others hear about it."

::flow Every step is saved, and then it becomes a message
Guest:c@0,0 | App servers:s@1,0 | Orders:hl@2,0
Restaurant:c@0,1 | Live servers:s@1,1 | Kafka:q@2,1
Courier:c@0,2 | Dispatcher:w@1,2 | Places:cache@2,2
Guest > App servers: order
App servers > Orders: save
Orders ~> Kafka: outbox
Kafka > Live servers
Live servers > Restaurant: new order!
Kafka > Dispatcher: accepted
Dispatcher > Places: who is near?
Dispatcher > Courier: a job for you
::

> tip: You|"The money: when Anna orders, we only reserve it. We take it when the food is at the door."

> note: Interviewer|"Good. The restaurant does not react to the new order. What happens?"

Stop here. Look at the drawing. What is missing?

> tip: You|"Oh. That is a good point, I have forgotten this. In my drawing the order would stay 'placed' for ever. Anna has paid and waits, and this is exactly what must not happen. May I repair it?"

> note: Interviewer|"Please."

> tip: You|"The order needs an alarm clock. I save one more thing with it: 'answer until 19:03'. A small job looks every few seconds for orders whose time is over. After one minute the tablet rings again. After three minutes the order becomes 'refused', the reserved money is set free, and Anna gets a message with other restaurants."

::lanes Nothing may wait for ever
x: 19:00, 19:01, 19:02, 19:03, 19:04
lane Order 60 :: 0-3 placed, no answer:warm; 3-4 refused:hot
lane What we do :: 1-1.8 ring again:cool; 3-4 money free, tell Anna:ok
::

> warn: Did you notice?|A hole was found. The answer was "good point, I have forgotten this", then what goes wrong, then the repair with something well known. No excuse, no panic. On the sheet this becomes a **plus**.

## Minutes 25 to 42: going deep
> note: Interviewer|"When do you call the courier?"

> tip: You|"When the restaurant says yes. Hmm, wait. Then the courier is there after 8 minutes, and the pizza needs 20. That is not good. Give me half a minute, please. I will take a small example."

Stop here too. Take a pencil and draw two bars: the kitchen and the courier.

::lanes The kitchen needs 20 minutes, the way to the restaurant 8
x: 0 min, 10 min, 20 min, 30 min
lane Kitchen :: 0-2 cooks:warm
lane Called at once :: 0-0.8 way:cool; 0.8-2 waits 12 min:hot; 2-3 rides:ok
lane Called later :: 1.2-2 way:cool; 2-3 rides:ok
::

> tip: You|"Now I see it. I calculate backwards. The food is ready at minute 20, the way takes 8, so I call at minute 12. If the restaurant said yes at 19:01, that is 19:13. So this is an alarm clock again: 'look for a courier at 19:13'."

> warn: Did you notice?|Stuck? Four steps got them out: **say it** ("wait, that is not good"), **ask for a moment**, **take a small example with numbers**, **draw it**. The interviewer could follow every thought. Silence would have shown nothing.

> note: Interviewer|"And how do you know that this kitchen needs 20 minutes?"

> tip: You|"From its old orders. We have the time between 'accepted' and 'ready' for each of them. I take the usual time for this hour, and more if many orders are waiting there. I begin with a simple average. Later a model can do it better."

> note: Interviewer|"It is Friday, it rains. 500 orders, 200 couriers."

> tip: You|"Three things. The delivery fee goes up in this part of the city: some guests wait, and more couriers go online. A courier may take two bags, if both homes lie on one way. And we say an honest time: 60 minutes, not 30."

::map One ride instead of two
size: 100, 46
px: 560
path [good]: 14 26, 44 26, 56 14, 82 14
path [dim]: 14 26, 14 38, 82 38, 82 14
dot 14 26 [hot] a: Restaurant
dot 56 14 [ok] a: Anna
dot 82 14 [ok] r: Ben
text 48 42 c: the second ride, saved
::

> note: Interviewer|"Anna watches the courier on her map. How does the position reach her phone?"

> tip: You|"100 new orders per second, each ten minutes on the way: that is 60,000 people who watch at the same time. Each of them has an open line to a live server. This server listens to the shared channel of her courier."

::flow From one phone to the other
Courier:c@0,0 | App servers:s@1,0 | Newest places:cache@2,0
Anna's phone:c@0,1 | Live server:s@1,1 | Channel of courier 9:q@2,1
Courier > App servers: every 5 s
App servers > Newest places: write over
App servers > Channel of courier 9
Channel of courier 9 > Live server
Live server > Anna's phone: SSE
::

> note: Interviewer|"Last one. The database with the orders dies at half past seven."

> tip: You|"A follower takes over, that takes perhaps 30 seconds. In this time nobody can order, but the kitchens go on cooking. The phones try again with the same key, so nothing is ordered twice."

> tip: You|"And one more thing: in these 30 seconds the three minutes of many orders run out. If my alarm clock starts again at once, it refuses thousands of orders, although the restaurants could not answer at all. So after a failure I give all waiting orders some minutes more."

> warn: Did you notice?|Nobody asked for this last thought. It comes from walking through the drawing once more after the failure: "what happens in the first minute afterwards?" This is what people with experience do.

## Minutes 42 to 45: the end
> tip: You|"The weak place is the dispatcher. If it stands still, food gets cold everywhere. So I watch one number: how many orders are 'ready' for more than five minutes and have no courier. With ten times more orders I would cut everything by city, because an order in one city never needs data from another one."

> note: Interviewer|"Thank you. Any question?"

> tip: You|"Yes. What do your engineers do on a Friday evening when it rains?"

## What the interviewer writes down
::stack A good result, with a hole in it
cols: Point | What was seen
{good} Unknown question | Three people, five old friends, a clear start
{good} Numbers | Orders small and exact, positions many and in memory
{warm} A hole | Forgot the restaurant that does not answer. Repaired it alone after one hint
{good} Stuck | Thought aloud, took an example, found the answer
{good} Failure | The minute after the failure, without being asked
::

!! I have not built this before, so let me first look for the parts in it that I know.
!! Good point, I have forgotten this. Here is what goes wrong, and here is the repair.
!! Give me half a minute, please. I take a small example with numbers.

?? How do you begin with a product that you do not know?
Say what it does for each person, choose three functions, and look for old friends inside: live, places, feeds, files, money, clocks.
?? Why are orders and positions kept in different places?
Orders are few and must be exact, so SQL. Positions are many, and only the newest one counts, so memory.
?? What prevents an order that waits for ever?
A time limit saved with the order, and a small job that looks for orders whose time is over.
?? The kitchen needs 20 minutes, the courier 8. When do you call?
At minute 12. Calculate backwards from the end.
?? You are stuck. What are the four steps?
Say it, ask for a moment, take a small example with numbers, draw it.
