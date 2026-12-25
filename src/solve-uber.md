title: Solution: Uber
sum: 250,000 positions per second in memory, 600 rides per second in SQL, and a matching between them that never gives one car to two people. The full answer in six steps.
words: uber lyft solution ride sharing taxi redis geo design answer
---
## 1. Ask (4 minutes)
"A rider orders a car from A to B. The nearest free driver gets the offer and can say yes or no. The rider sees the car coming. Payment and shared rides I leave out. The one thing that must never happen: two rides for one driver. Is that right?"

::stack What we agreed on
cols: What it must do | How well
{plain} Order a ride | A driver is found within 30 seconds
{plain} See the car | The position is a few seconds old at most
{good} One ride, one driver | Always, also if something breaks
::

## 2. Rough numbers (3 minutes)
::steps Two very different streams
Positions | 1 million drivers / 4 seconds | 250,000 per second
Rides | 20 million a day / 100,000 | 200 per second
At the peak | three times as much | 600 per second
Changes in the database | each ride changes its state about 5 times | 3,000 per second
::

::stack So I need two different stores
cols: | Positions | Rides
{plain} How many writes | 250,000 per second | 3,000 per second
{plain} Worth something for | 4 seconds | Years
{plain} May it get lost? | Yes, it repairs itself | Never
{good} So | Memory: Redis | SQL with transactions
::

"This table is the heart of my design."

## 3. API and data (4 minutes)
::note The calls
POST /drivers/me/position { "lat": 48.86, "lon": 2.35 } || every 4 seconds, from the driver
POST /rides { "from": [...], "to": [...] } || from Anna. The answer: ride 911, and the price
POST /offers/911/answer { "yes": true } || from the driver
an open line || to Anna: "Dev is coming", then the position of the car
::

::tables Two small tables, and they must be right
[rides] id, rider, driver, state, price
911, Anna, 42, offered, 14 dollars !hot
912, Ben, 17, driving, 9 dollars !ok
[drivers] id, state, ride, offer ends
42, offered, 911, 18:05:15 !hot
17, driving, 912,
51, free, ,
::

## 4. The drawing (8 minutes)
::flow Positions on top, rides below, matching between them
Drivers:c@0,0 | App servers:s@1,0 | Positions, Redis:cache@2,0 | Kafka, history:q@3,0
Anna:c@0,1 | Ride servers:s@1,1 | Matching:hl@2,1 | Map service:s@3,1
Line servers:s@1,2 | Rides, SQL:db@2,2
Drivers > App servers: 4 s
App servers > Positions, Redis
Positions, Redis ~> Kafka, history
Anna > Ride servers: a car
Ride servers > Matching
Matching > Positions, Redis: near?
Matching > Map service: time?
Matching > Rides, SQL: reserve
Line servers <> Anna: open line
::

"I go through it. All drivers send their position, and only the newest one stays, in Redis. Anna orders a car. The matching asks Redis for the free cars near her, asks the map service for the real driving time, reserves the best one in the SQL database, and only then sends the offer to the driver."

## 5. Go deep (11 minutes)
### Who is near?
"The map is cut into boxes of about one kilometre. I take the box of Anna and the eight around it, that is perhaps eleven free cars. Only for these I ask for the real driving time, because a river can make 300 metres into ten minutes."

### One ride, one driver
::seq Reserve first, then offer
For Anna | Rides, SQL | Driver 42 | For Ben
0>1: 42: free becomes offered
1+>0: 1 row changed
3>1: 42: free becomes offered
1=>3: 0 rows, too late
3: takes the next best car
0>2: do you want this ride?
2+>0: yes
0>1: ride 911: accepted
::

"The database decides, not my program. The offer ends after 15 seconds. If the driver says nothing, the state goes back to free, and the next one is asked."

### Something dies in the middle
"Every step is a state in the database: asked, offered, accepted, driving, paid. If the matching server dies after reserving, the offer simply ends after 15 seconds, and another server begins again with ride 911."

::flow The states of a ride
asked:s@0,0 | offered:cache@1,0 | accepted:s@2,0 | driving:hl@3,0 | paid:ok@3,1
cancelled:x@1,1
asked > offered
offered > accepted
offered ~> asked: no answer
accepted > driving
driving > paid
offered => cancelled
accepted => cancelled
::

### The car on the map of Anna
"Her phone has an open line to a line server, as in a chat. The position of car 42 goes into the channel of ride 911, and only this one line server listens to it. The app draws the way between two positions by itself, so the car glides."

### Every city for itself
::flow If Paris is down, London does not notice
Positions London:cache@0,0 | Servers London:s@1,0 | Rides London:db@2,0
Positions Paris:cache@0,1 | Servers Paris:s@1,1 | Rides Paris:db@2,1
Servers London > Positions London
Servers London > Rides London
Servers Paris > Positions Paris
Servers Paris > Rides Paris
::

"No rider in London needs a driver in Paris. So each city has its own Redis and its own part of the database. This keeps everything small, and a failure stays in one city."

### When something breaks
::stack Four bad days
cols: What happens | What we do
{plain} The Redis of a city is gone | Wait four seconds. All drivers have reported again
{plain} The phone of a driver is off during a ride | The ride stands in the database. After five minutes we ask Anna
{plain} Nobody says yes | A larger circle. After two minutes we tell Anna honestly
{plain} The map service is slow | Take the straight distance for a while, a circuit breaker protects us
::

## 6. Finish (2 minutes)
1. "The weakest point is the matching on New Year's Eve: very many people, few cars. I would collect the requests of an area for two seconds and solve them together."
2. "I watch the time from the order to the yes of the driver, and how many offers get no answer."
3. "With more time I would talk about the price at busy hours, and about payment."

## Compare with your sheet
::stack One point for each line
cols: Did you have it? | Why it matters
{good} 250,000 positions, but only 600 rides | The reason for two stores
{good} Positions only in memory, by city | Shows that you know what may be lost
{good} Nine boxes, then the real driving time | Cheap first, expensive last
{good} Reserve with a condition, offer with an end | This is what they wait for
{good} The open line for one single car | You used day 8
::

## The official words
| They say | It means |
| **Geospatial index (H3, geohash)** | Which drivers are near |
| **Trip state machine** | Asked, accepted, on the way, driving, done |
| **Surge pricing** | Dearer where many want a car |
| **Lease (driver lock)** | A driver is asked by one trip only |

!! Positions live in memory and repair themselves. Rides live in SQL and are never lost.
!! The matching finds cars in memory, but it decides in the database with one conditional update.
!! Each city is its own small system. A failure stays there.

?? Why two different stores?
Positions: very many, worthless after 4 seconds. Rides: few, and they must be right for years.
?? What does "reserve first, then offer" prevent?
Two riders cannot get the same driver. The second one changes 0 rows and takes the next car.
?? The matching server dies after it has reserved a driver. What happens?
The offer ends after 15 seconds. The driver is free again, and another server goes on with the ride.
?? The Redis of Paris is empty after a crash. What do you do?
Nothing. After four seconds all cars have sent their position again.
?? How does the position reach only Anna?
Through a channel for her ride. The line server that holds her open line listens to it.
