title: Near me: why a map needs boxes
sum: "All pizza places within 2 km." It sounds like an easy question, and a normal index cannot answer it. The trick that helps: cut the map into boxes with names.
words: near me nearby proximity search latitude longitude geospatial index boxes grid neighbours haversine postgis geo
---
Anna stands in Paris and is hungry. She presses "near me". The answer should be there in a moment, out of a hundred million places on earth. How? (Interviewers call this a **proximity search**. Proximity means being near.)

Each place has two numbers. The **latitude** says how far north it is, the **longitude** how far east. Paris is 48.86 north and 2.35 east.

## Why a normal index does not help
On day 4 you learned: an index is a list, sorted by **one** thing. Take an index on the latitude. It quickly finds everything that is as far north as Paris:

::map You want the red box. The index gives you the yellow stripe
size: 360, 180
px: 640
area 0 0 360 180 [dim]
area 0 35 360 12 [warm]
area 176 35 12 12 [hot]
text 60 22: also as far north as Paris
text 262 66: only these are near Anna
::

Vancouver, Vienna, half of Mongolia: all in the same stripe. An index on the longitude gives a second stripe, from the North Pole to the South Pole. Millions of rows for twenty pizzas.

> ex: The telephone book|It is sorted by name. "All people who live in my street" is a terrible question for it. You would have to read every page. You need a second book, sorted by streets.

## The trick: boxes with names
So we make such a second book. Cut the map into boxes, and give each box a name. Beside each place we write the name of its box. The name is **one** thing, and one thing can be sorted. An index for places on a map is called a **geospatial index**.

::tables A new column solves it
[places] name, latitude, longitude, box
Pizza Roma, 48.861, 2.337, B2 !ok
Bakery, 48.858, 2.341, B2 !ok
Sushi Bar, 48.853, 2.369, C3
op index on box: "all of B2" is one quick look
::

"Near me" now means: everything in my box. Nearly right. But look where Anna stands:

::map The nearest pizza is ten steps away, in the box next door
size: 30, 30
px: 380
area 0 0 10 10 [cool]
area 10 0 10 10 [cool]
area 20 0 10 10 [cool]
area 0 10 10 10 [cool]
area 10 10 10 10 [warm]
area 20 10 10 10 [cool]
area 0 20 10 10 [cool]
area 10 20 10 10 [cool]
area 20 20 10 10 [cool]
circle 18.6 13 7 [line]
dot 18.6 13 [ok] l: Anna
dot 21.6 14.5 [hot] r: pizza
dot 13.4 17.8
dot 24 26.5
dot 4 5
::

So always take **nine boxes**: the own one and the eight around it. If a box is at least as wide as the circle you want, nine boxes are always enough.

::steps The whole search
Which box am I in? | a small calculation
Take nine | my box and the eight around it. Nine quick looks into the index
Measure | the real distance to each place that was found. Throw out what lies outside the circle
Sort | the nearest first, or the best stars first
::

Remember these four steps. Every solution in the world for "near me" works like this. Only the boxes look different:

::stack Four ways to cut the map
cols: Name | The boxes | You find it in
{plain} **Grid** | All of the same size | Your own small solution
{good} **Geohash** | A name of letters. Longer name, smaller box | Redis, every database
{tcp} **Quadtree** | Large in the desert, small in the city | The memory of your own server
{eth} **Hexagons (H3)** | Six sides, all neighbours equally far away | Uber
::

The next two lessons show you geohash and quadtree. If somebody asks "and what would you take in a normal company?", there is a third answer: **PostGIS**. This is an addition to PostgreSQL that understands places. For most companies it is enough for years.

## Near is not always quick
The nearest taxi is 500 metres away. But there is a river between you:

::map The straight line, and the road
size: 100, 56
px: 600
path: 52 0, 48 14, 54 28, 49 42, 53 56
path [hot]: 30 20, 70 24
path [good]: 30 20, 30 48, 72 48, 70 24
dot 30 20 [ok] l: you
dot 70 24 [hot] r: taxi
text 63 15: 500 m, but water
text 72 53: 12 minutes over the bridge
::

Calculating the real way over streets is expensive. So do it in two steps: first find the ten nearest by straight line, which is cheap. Then ask for the real driving time only for these ten.

## First question: does it move?
Before you design anything, ask this. It changes everything:

::stack Two very different tasks
cols: | It stands still | It moves
{plain} Examples | Shops, hotels, bus stops | Taxis, couriers, scooters
{plain} A new position | Nearly never | Every few seconds
{plain} What is the hard part? | Very many **questions** | Very many **writes**
{good} So | An index, many copies, a cache | Memory, only the newest position
::

Today you design one of each: first "restaurants near me", then Uber.

## The official words
| They say | It means |
| **Bounding box** | A simple frame, checked first |
| **Haversine formula** | The distance along the round earth |
| **Radius search** | All within so many metres |

!! A normal index knows only one direction. So I cut the map into boxes with names, and index the name.
!! I always look into my box and its eight neighbours, and measure the real distance at the end.
!! First I ask: do the things stand still or do they move? That is a reading problem or a writing problem.

?? Why is an index on the latitude not enough?
It finds everything that is as far north, in a stripe all around the earth.
?? Why nine boxes and not one?
You may stand at the edge of your box. Then the nearest place lies in the next one.
?? Why must you still measure the distance at the end?
Boxes have corners. Some places in them are too far away.
?? How do you use the real driving time without paying too much for it?
First take the ten nearest by straight line, then ask for the driving time only for these.
?? What changes if the things move?
Then there are very many writes, and only the newest position counts. It belongs in memory.
