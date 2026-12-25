title: Day 10 out loud
sum: Twenty minutes without reading: boxes with names, the trap at the border, a million cars in memory, and one ride for one driver.
words: review day 10 self test recall quiz speaking practice official words vocabulary
speak: 10
---
"Near me" is hidden in many questions: taxis, food, dating, games, scooters, weather. If you can say today's four steps in your sleep, you have a good start in all of them.

## The day in one line
::flow Two sentences for each box
Boxes with names:s@0,0 | Nine boxes:hl@1,0 | Quadtree:db@2,0
The map of Anna:ok@0,1 | Reserve, then offer:hl@1,1 | Cars in memory:cache@2,1
Boxes with names > Nine boxes
Nine boxes > Quadtree
Quadtree > Cars in memory
Cars in memory > Reserve, then offer
Reserve, then offer > The map of Anna
::

## Say it out loud (9 minutes)
::stack Five small talks
cols: Explain this | Time | These words must be in it
{tcp} Why a normal index cannot find "near me" | 1 min | one direction, stripe, box, name
{ip} The whole search in four steps | 1 min | my box, eight around, measure, sort
{eth} Geohash or quadtree? | 2 min | letters, 5 km, crowded, memory, tree
{hot} Two riders, one car | 2 min | free, offered, 1 row, 0 rows, 15 seconds
{good} Uber, like in the interview | 3 min | two stores, matching, open line, city
::

## Does it stand still or does it move?
::stack Say the store too
cols: The things | Your answer?
{plain} All bus stops of the world | ?
{plain} 300,000 couriers on bicycles | ?
{plain} Hotels | ?
{plain} The way that a taxi took last Friday | ?
{plain} Friends who show me where they are now | ?
::

## Quick sums
::stack Without a calculator
cols: The question | Your answer?
{plain} 300,000 couriers send every 5 seconds. Writes per second? | ?
{plain} 10 million places, 24 bytes each. How much memory? | ?
{plain} 5 million rides a day. How many per second? | ?
{plain} "Within 3 km." How many letters of the geohash? | ?
::

## The words they use
Interviewers use the official names. Cover the simple words with your hand, and explain each name yourself.

::stack The words of day 10
cols: They say | In simple words
{plain} **Proximity search** | "What is near me?"
{plain} **Geospatial index** | An index for places on a map
{plain} **Geohash** | The name of a box. Longer name, smaller box
{plain} **Quadtree** | Boxes that are cut in four where it is crowded
{plain} **ETA** | The estimated time of arrival
{plain} **Dispatch, matching** | Finding the driver for a ride
{plain} **State machine** | A list of states, and which step is allowed from where
{plain} **Surge pricing** | A higher price when there are too few cars
::

## If something was missing
::stack Read only this again
cols: You got stuck at | Read again
{plain} Stripe, boxes, the river | [Near me](near-me.html)
{plain} Letters, border | [Geohash](geohash.html)
{plain} Leaf, memory, hexagons | [Quadtree](quadtree.html)
{plain} The box as a key in the cache | [Restaurants near me](design-nearby.html)
{plain} Newest position, silent cars | [Things that move](moving-drivers.html)
{plain} Offer, states, two seconds | [One ride, one driver](matching.html)
::

**Still or moving:** Bus stops: still, an index and a cache. Couriers: moving, memory, only the newest. Hotels: still. The way of last Friday: it does not change any more, cheap storage. Friends: moving, memory with an end time, and only for people who are allowed to see it.

**The sums:** 60,000 per second. 240 MB. 50 per second. 5 letters.

!! My box, the eight around it, measure, sort.
!! What moves lives in memory. What must be right lives in SQL.
!! Reserve first, then offer, and every offer has an end.

?? What do two places with the same long geohash beginning have in common?
They lie in the same small box, so they are near each other.
?? Why do you always look into nine boxes?
A border may run right beside you.
?? How large is a box with 6 letters?
About one kilometre.
?? When does a quadtree cut a box?
When it holds more points than allowed.
?? Why is "the exact place" a bad cache key?
Nobody stands twice at the same place. The box is a good key.
?? How is a silent car taken off the map?
Beside it stands the time of the last sign. After 30 seconds it disappears.
?? What does "0 rows changed" tell you?
Somebody was quicker. Take the next best car.
?? From day 9: what happens to a video after the upload?
It is checked, cut into pieces, and converted into several sizes by many workers. Then the list is written.
?? From day 5: what is a shard key, and which one did you use today?
The value that decides on which shard a row lies. Today it was the city.
