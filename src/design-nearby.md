title: Design "restaurants near me" together
sum: Yelp or the pizza search of Google Maps. Places that stand still, thousands of questions per second. We build it step by step, with a stop before each decision.
words: design yelp google maps places nearby proximity service restaurants guided filter radius
---
This question is asked a lot, and it is one of the kind ones: the numbers are small, and one good idea carries it. At each "Stop" say your own answer first.

> note: The question|"Design a service that shows restaurants near me. Like the search in Google Maps, or like Yelp."

## 1. Ask
::stack What we agree on
cols: What it must do | How well
{plain} Search by place, distance and kind ("pizza, 1 km") | Under 200 ms
{plain} Show the page of one restaurant | Opening hours, photos, stars
{plain} Owners add and change a restaurant | May appear an hour later
{plain} All over the world | 100 million places
::

Reviews, booking a table and the way to the restaurant we leave out.

## 2. Rough numbers
::steps Many questions, hardly any changes
Searches | 100 million people × 5 a day / 100,000 | 5,000 per second
At the peak | at noon, three times as much | 15,000 per second
Changes | 1 million a day / 100,000 | 10 per second
The facts | 100 million places × 1 KB | 100 GB
The index | 100 million × 24 bytes | 2.4 GB
::

> tip: Stop|Look at the numbers. Do you need shards? What is the main problem here?

**No shards.** 100 GB fit on one machine, and 10 writes per second are nothing. The problem is the reading: 500 times more questions than changes. So: **copies and caches**. Say this aloud. It is good to say what you do **not** need.

## 3. API and data
::note Three calls
GET /places?lat=48.86&lon=2.35&km=1 || the search, with filters such as kind=pizza. The answer: 20 places and a cursor
GET /places/77 || the page of one restaurant
POST /places || an owner adds a restaurant
::

::tables One table with one special column
[places] id, name, kind, stars, lat, lon, geohash
77, Roma, pizza, 4.6, 48.861, 2.337, u09tvn !ok
78, Lena, bakery, 4.8, 48.860, 2.334, u09tvn !ok
79, Sora, sushi, 4.1, 48.853, 2.369, u09tvv
op index on geohash
::

## 4. The drawing
::flow Search from memory, facts from the cache
Anna:c@0,1 | Load balancer:lb@1,1 | Search servers:hl@2,0 | Index job, hourly:w@3,0
Page servers:s@2,1 | Places, SQL:db@3,1
CDN, photos:cache@1,2 | Cache, pages:cache@2,2
Anna > Load balancer
Anna > CDN, photos
Load balancer > Search servers
Load balancer > Page servers
Page servers > Cache, pages
Page servers > Places, SQL: on a miss
Places, SQL > Index job, hourly
Index job, hourly > Search servers
::

Each search server holds the **whole index** in its own memory: 2.4 GB, that is nothing. A search does not touch the database at all. If one server answers 2,000 searches per second, 8 of them are enough for the peak, and with some air 12.

## 5. Go deep
### How large are the boxes?
> tip: Stop|Anna chooses "500 m", Ben "3 km", Cara "20 km". How many letters of the geohash do you take for each?

::stack The distance decides the length
cols: The distance | Letters | One box is about
{good} 500 m | 6 | 1 km
{good} 3 km | 5 | 5 km
{good} 20 km | 4 | 20 to 40 km
::

We store the long word and use only the beginning. And always nine boxes, then measure, then sort.

### Too few, or too many
In a small village the 1 km circle holds one bakery. Then the server takes a larger circle and asks again. In the centre of Tokyo it is the other way round: 5,000 places in one box.

::flow The search repairs itself
Nine boxes:s@0,0 | How many are found?:hl@1,0 | Measure, sort, show 20:ok@2,0
One letter less:cache@0,1 | One letter more:cache@2,1
Nine boxes > How many are found?
How many are found? +> Measure, sort, show 20: about right
How many are found? > One letter less: under 20
How many are found? > One letter more: thousands
::

Or take a quadtree. It has done this work already, because its boxes are small where many places are.

### A cache for places?
> tip: Stop|A cache needs a key. Anna stands at 48.86103, 2.33672. Ten steps further the numbers are different. Will anybody ever hit the same entry?

Never. So do not take the exact place as the key, but the **box**:

::note One entry serves everybody who stands in the same box
"u09tvn:pizza" || the key: the box and the kind
77 Roma, 91 Napoli, 93 Etna ... || the value: all pizza places in this box
1 hour || the lifetime. A new restaurant may appear an hour later
::

The server fetches the nine boxes from the cache, and measures from the **exact** place of Anna. So everybody gets the right order, and thousands share the same nine entries.

::bars Searches that must do real work
The exact place as the key | 15,000 per second | 15000 | hot
The box as the key, hit rate 95% | 750 per second | 750 | good
::

### Only what is open, with good stars
First the boxes, then the filter: kind, open now, at least four stars. The other way round would be slow, because "all pizza places of the world" is a very long list. The place always cuts away the most.

### When something breaks
::stack Three bad days
cols: What happens | What Anna notices
{plain} A search server dies | Nothing. The load balancer asks the others
{plain} The new index has a mistake in it | We keep the last three and go back to the old one
{plain} The leader of the database is down | Searching works. Only owners cannot change anything for a moment
::

## 6. Finish
1. "The weakest point is a wrong new index, because it reaches all servers. So I give it first to one server and compare the answers."
2. "I watch the time of a search at p99, and how many searches find fewer than five places."
3. "With more time I would talk about sorting by taste, and about showing the way."

## The official words
| They say | It means |
| **Proximity service** | "What is near me" as a service of its own |
| **Read replica** | A copy only for reading |
| **Geohash index** | The squares as a column with an index |

!! This is a reading problem: 500 searches for each change. So I use copies in memory and no shards.
!! The key in the cache is the box, not the exact place. So thousands of people share one entry.
!! First the boxes, then the filter, then the real distance.

?? Why do we not need shards here?
100 GB fit on one machine, and there are only 10 changes per second.
?? Why is the exact place a bad key for the cache?
Everybody stands somewhere else, so nobody ever hits the same entry.
?? How does a new restaurant come into the index?
A job builds a fresh index every hour. The owners were told that it may take a while.
?? What do you do if the nine boxes hold only two places?
Take larger boxes, one letter less, and ask again.
?? Which comes first: the filter "pizza" or the nine boxes?
The boxes. They throw away nearly the whole world.
