title: Things that move: a million cars
sum: 250,000 new positions per second, and each one is worthless after four seconds. Why they live in memory, how the silent ones disappear, and how the little car moves on your screen.
words: moving objects drivers couriers gps position update redis geoadd geosearch expire history map live tracking city shard
---
A restaurant stands still. A taxi never does. A million drivers send their position every four seconds, so that riders can find them. Let us count first, as always:

::steps Small messages, very many
Drivers on the road | given | 1 million
Each sends its position | every 4 seconds | 250,000 per second
One SQL database can write | about | 5,000 per second
So we would need | 250,000 / 5,000 | 50 leaders
::

Fifty databases for numbers that nobody wants any more after four seconds? No. **Only the newest position counts.** So write it over the old one, in memory.

> ex: The magnetic board|In the office of a small taxi company hangs a map with magnets. If a taxi calls, somebody moves its magnet. Nobody writes down where it was before. The board shows only now.

## Redis can do it by itself
::note Two commands are enough
GEOADD drivers:paris 2.35 48.86 driver42 || driver 42 is here now. The old position is gone
GEOSEARCH drivers:paris FROMLONLAT 2.34 48.86 BYRADIUS 2 km ASC COUNT 10 || the 10 nearest within 2 km, nearest first
::

Inside, Redis makes a geohash number from the two values and keeps it sorted. It takes the nine boxes and measures, exactly as you learned it.

Is it much work when a car moves? Hardly ever:

::cells Most of the time the car stays in its box
row Box: u09tvn, u09tvn, u09tvn, u09tvn, u09tvq:hot, u09tvq
row To do: number, number, number, number, move:hot, number
note: In 4 seconds a car drives about 50 metres. Nearly always only the two numbers change
::

## Every city for itself
Somebody in Paris never needs a car in London. So each city has its own Redis. This is the most natural way of cutting data that you will ever see.

::flow The newest in memory, the past in peace
Drivers:c@0,1 | App servers:hl@1,1
Redis Paris:cache@2,0 | Redis London:cache@2,1
Kafka:q@2,2 | History, cheap storage:st@3,2
Drivers > App servers: 250,000/s
App servers > Redis Paris
App servers > Redis London
App servers > Kafka
Kafka > History, cheap storage
::

And the old positions? The bill needs them ("how many kilometres was it really?"), and so do quarrels. They go through Kafka in large packages into cheap storage. Nobody waits for that.

::bars Where do 250,000 writes per second fit?
SQL databases needed | 50 | 50 | hot
Redis machines needed | 3 | 3 | good
::

## The car that is silent
A tunnel, an empty battery, a driver who simply goes home. Nobody signs off. So beside each car stands the time of its last sign, and after 30 seconds it is taken off the map.

::lanes No sign for 30 seconds: away with it
x: 0 s, 4 s, 8 s, 38 s, 42 s
lane Car 42 :: 0-1 here; 1-2 here; 2-4 silence:hot
lane Riders see :: 0-3 the car:ok; 3-4 nothing:dim
::

And if the whole Redis of Paris dies? For once this is nearly funny: **do nothing**. After four seconds all drivers have sent their position again, and the board is full.

> tip: A good sentence for the interview|"This data repairs itself. After four seconds everything is new. So I do not need a copy on disk." It shows that you do not protect everything in the same way.

## Anna watches her car
Now a driver is on the way to Anna, and she wants to see the car. This is the open line of day 8. The position goes on a channel for this one ride, and only Anna listens.

::flow From the car to the one who is waiting
Car 42:c@0,0 | App servers:s@1,0 | Channel ride 911:q@2,0
Anna:c@0,1 | Line server:hl@1,1
Car 42 > App servers: every 4 s
App servers > Channel ride 911
Channel ride 911 > Line server
Line server +> Anna
::

The car would jump every four seconds. So the app of Anna draws the way between two positions by itself, slowly, and it looks as if the car was gliding.

::cells Two real positions, and what the app draws between them
row Real: here:ok, :gap, :gap, :gap, here:ok
row Drawn: 1:cool, 2:cool, 3:cool, 4:cool, 5:cool
::

A standing car sends less often. This saves battery, and we save a lot of messages.

## The official words
| They say | It means |
| **Write heavy** | Very many small changes each second |
| **TTL** | A dot that has not moved for long goes away |
| **Sharding by city** | Each part holds one area |
| **Interpolation** | The picture moves smoothly between two dots |

!! Only the newest position counts. So I write it over the old one in memory, one Redis for each city.
!! A car that is silent for 30 seconds is taken off the map.
!! If the memory is lost, it repairs itself: after four seconds all cars have reported again.

?? 1 million drivers, one position every 4 seconds. How many writes?
250,000 per second.
?? Why not into the SQL database?
It would need about 50 of them, for data that is worthless after four seconds.
?? How do you cut the data?
By city. Nobody in Paris looks for a car in London.
?? What do you need the old positions for?
For the bill, for quarrels and for statistics. They go through a queue into cheap storage.
?? How does Anna see the car move smoothly?
The app gets a position every four seconds and draws the way between them by itself.
