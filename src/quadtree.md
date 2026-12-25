title: Quadtree: small boxes only where it is crowded
sum: A map that cuts itself into four when a box is too full. Then hexagons in two pictures, and the answer to "which one would you take?"
words: quadtree tree split leaf memory rebuild hexagon h3 s2 r-tree grid compare uneven density
---
In the middle of Tokyo one box holds 50,000 shops. In the desert a million boxes hold nothing. A **quadtree** solves this with one rule: *is a box too full? Then cut it into four.*

> ex: The maps for tourists|One page shows the whole region. For the old town there is an extra page with larger drawings, because there is so much to see. For the forest nobody prints an extra page.

## How it grows
We say: at most **3** points in one box. (In real systems it is about 100.) Three shops are fine. Then the fourth one opens:

::map The fourth shop: cut into four. The number says how many are inside
size: 100, 60
px: 420
area 0 0 50 30: 1
area 50 0 50 30: 2
area 0 30 50 30: 0
area 50 30 50 30: 1
dot 16 14
dot 70 12
dot 62 44
dot 88 20 [hot] b: new
::

More shops open in one corner. The cutting goes on, but only there:

::map Many shops in one corner: small boxes only there
size: 100, 100
px: 440
area 0 0 50 50
area 0 50 50 50
area 50 50 50 50
area 50 0 25 25
area 75 0 25 25
area 75 25 25 25
area 50 25 12.5 12.5 [warm]
area 62.5 25 12.5 12.5 [warm]
area 50 37.5 12.5 12.5 [warm]
area 62.5 37.5 12.5 12.5 [warm]
dot 14 20
dot 30 80
dot 82 72
dot 60 11
dot 90 13
dot 54 30
dot 58 34
dot 71 29
dot 67 34
dot 54 43
dot 59 46
dot 67 41
dot 71 46
::

## The same thing as a tree
Each box that was cut has four children. NW is the upper left one (north-west), SE the lower right one. A box that was not cut is a **leaf**, and only the leaves hold shops. You know trees from the index on day 4.

::tree The tree for the map above (the number is how many points)
[whole map]*
  [NW: 1]
  [NE]*
    [NW: 1]
    [NE: 1]
    [SW]*
      [2]
      [2]
      [2]
      [2]
    [SE: 0]
  [SW: 1]
  [SE: 1]
::

"In which box is this shop?" At each step there are only two questions: left or right? Up or down? With 100 million places and 100 in each leaf you are there after 10 to 15 steps.

## Finding everything on the screen
Begin at the top. Does this box touch my screen? If not, throw it away **with everything below it**.

::map The screen touches only a few boxes. All grey ones are never opened
size: 100, 100
px: 440
area 0 0 50 50 [dim]
area 0 50 50 50 [dim]
area 50 50 50 50 [dim]
area 50 0 25 25 [dim]
area 75 0 25 25 [dim]
area 75 25 25 25 [ok]
area 50 25 12.5 12.5 [dim]
area 62.5 25 12.5 12.5 [ok]
area 50 37.5 12.5 12.5 [dim]
area 62.5 37.5 12.5 12.5 [ok]
area 65 27 20 20 [redline]
dot 71 29
dot 67 34
dot 67 41
dot 71 46
dot 54 30 [dim]
dot 58 34 [dim]
dot 54 43 [dim]
dot 59 46 [dim]
dot 90 13 [dim]
dot 60 11 [dim]
dot 14 20 [dim]
dot 30 80 [dim]
dot 82 72 [dim]
::

This is the real strength: whole countries are thrown away in one step.

## How many points in one leaf?
::stack Too small, good, too large
cols: Points in a leaf | What happens
{hot} 1 | Millions of tiny boxes, a very deep tree
{good} About 100 | Few steps down, and a short list to look through
{hot} 100,000 | Each search reads a huge list
::

## Where does it live?
A quadtree is not a table. It lives **in the memory** of your own servers. Does that fit?

::steps 100 million places
The leaves | 100 million × 24 bytes (number and position) | 2.4 GB
The boxes above | about 0.3 million × 64 bytes | 0.02 GB
Together | fits into the memory of any server | 2.4 GB
::

So one machine can hold the whole earth. We need several only because so many people ask:

::flow Several equal copies answer, a nightly job builds a fresh tree
Phone:c@0,0 | Load balancer:lb@1,0 | Tree, copy 1:s@2,0
Tree, copy 2:s@2,1 | Shops:db@0,1 | Nightly build:w@1,1
Phone > Load balancer
Load balancer > Tree, copy 1
Load balancer > Tree, copy 2
Shops > Nightly build
Nightly build ~> Tree, copy 2: new tree
::

The truth is in the database. If a server starts again, it builds its tree new, and that takes some minutes. So never start all of them again at the same time.

## Hexagons, in two pictures
Uber took another way. With squares some neighbours are nearer than others. With hexagons all six are equally far away:

::map Squares: some neighbours are nearer than others
size: 90, 90
px: 340
area 0 0 30 30 [warm] c: 1.4
area 30 0 30 30 [cool] c: 1
area 60 0 30 30 [warm] c: 1.4
area 0 30 30 30 [cool] c: 1
area 30 30 30 30 [hot] c: me
area 60 30 30 30 [cool] c: 1
area 0 60 30 30 [warm] c: 1.4
area 30 60 30 30 [cool] c: 1
area 60 60 30 30 [warm] c: 1.4
::
::map Hexagons: all six neighbours are equally far away
size: 90, 66
px: 400
hex 45 33 11 [hot]: me
hex 64.05 33 11 [cool]: 1
hex 25.95 33 11 [cool]: 1
hex 54.53 16.5 11 [cool]: 1
hex 35.47 16.5 11 [cool]: 1
hex 54.53 49.5 11 [cool]: 1
hex 35.47 49.5 11 [cool]: 1
::

This is good for comparing areas: "here are 40 people who want a car, next door there are 12". The tool is called **H3**. More you do not need to know.

## Which one would you take?
::stack The honest answer
cols: | Geohash | Quadtree | Hexagons (H3)
{plain} Boxes | All equal | Small where it is crowded | All equal
{plain} Lives in | Any database | Memory of your servers | A number in any database
{plain} Something moves | Cheap: a new word | Expensive: boxes split and join | Cheap: a new number
{good} Take it for | The simple start, moving cars | Places that stand still, crowded cities | Counting and comparing areas
::

A good sentence for the interview: "I begin with geohash, because it needs no new system. If the crowded cities become a problem, I go to a quadtree."

## The official words
| They say | It means |
| **Adaptive grid** | Small squares only where much is going on |
| **R tree** | Boxes around things, like in PostGIS |
| **S2, H3** | The map in cells, from Google and from Uber |

!! A quadtree cuts a box into four only when it is too full. So the city gets small boxes and the desert one large one.
!! A search throws away whole branches that do not touch my area.
!! 100 million places need about 2.4 GB. So each server holds the whole tree in memory, and I run several copies.

?? When is a box cut?
When it holds more points than allowed, for example more than 100.
?? Why is a quadtree better than equal boxes for a large city?
It has small boxes where many places are, and large ones where nothing is.
?? The server with the tree starts again. Where does the tree come from?
It is built again from the database. That takes minutes, so not all servers may start at the same time.
?? Why is a quadtree not so good for a million moving cars?
Every few seconds cars change their box, and the boxes would split and join all the time.
?? What is the good thing about hexagons?
All six neighbours are equally far away. So comparing areas is fair in every direction.
