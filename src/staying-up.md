title: Staying up: what if this box dies?
sum: Walk along your own drawing with a finger and ask this question at every box. What to do about each answer, and why most failures come from people who change something.
words: availability redundancy zone region active passive active active deployment rolling blue-green blue green canary feature flag migration slo sla sli error budget
---
Nearly every interview has this moment. The interviewer points at one box of your drawing and says: "And if this one dies?" Do it yourself, before they do. It is a simple game: put your finger on each box and ask.

::flow Where would everything stop?
Users:c@0,1 | Load balancer:bad@1,1
App server 1:s@2,0
App server 2:s@2,2
Database:bad@3,1 | One building:bad@3,2
Users > Load balancer
Load balancer > App server 1
Load balancer > App server 2
App server 1 > Database
App server 2 > Database
::

If app server 1 dies, nobody notices. But the red boxes exist only **once**. If one of them dies, everything stops. Such a box is called a **single point of failure**. Do not forget the last one: the building with all your machines is also a box.

::flow After the repair: everything twice, in two buildings
Users:c@0,1
Load balancer 1:lb@1,0 | App servers:s@2,0 | Leader:hl@3,0
Load balancer 2:lb@1,2 | App servers#2:s@2,2 | Follower:db@3,2
Users > Load balancer 1
Users > Load balancer 2
Load balancer 1 > App servers
Load balancer 2 > App servers#2
App servers > Leader
App servers#2 > Leader
Leader > Follower
zone Building A@1,0,3,0
zone Building B@1,2,3,2
::

## How far apart?
::stack Two words that you need
cols: Word | Distance | Protects you against
{tcp} **Zone**: another building | A few kilometres, 1 ms | Fire, power cut, broken cooling
{good} **Region**: another part of the world | Thousands of kilometres, 20 to 200 ms | An earthquake, or a mistake that hits a whole region
::

Two or three **zones** are normal and cheap: 1 ms is so short that the follower can confirm every write. A second **region** is a large step. The next lesson is about it.

## Does the second one work, or does it wait?
::stack Two ways to have two
cols: | One waits (active-passive) | Both work (active-active)
{plain} On a normal day | The second one does nothing | Both serve users
{plain} One dies | A short break, then the second takes over | Hardly noticed
{plain} The difficult part | Does it really work when you need it? | Changes in two places can collide
{good} Normal for | Database leaders, load balancers | App servers, regions for reading
::

One more small sum that people forget. Two servers, both 80% busy. One dies. Now the other one should do 160%. It dies too. So with two servers each may be only **half** busy, with three only two thirds.

::cells Three servers. Is there room if one dies?
row Normal day: 60%:ok, 60%:ok, 60%:ok
row One dies: 90%:warm, 90%:warm, gone:dim
note: 180 divided by 2 is 90. It is tight, but it holds. With 80% each it would not
::

## Most failures are home-made
A new version of your own program is more dangerous than an old disk. Bringing it out is called a **deployment**. Do it in a way that you can stop:

::cells Rolling: one server after the other
row Start: v1:dim, v1:dim, v1:dim, v1:dim
row Step 1: v2:ok, v1:dim, v1:dim, v1:dim
row Step 2: v2:ok, v2:ok, v1:dim, v1:dim
row End: v2:ok, v2:ok, v2:ok, v2:ok
::

::flow Canary: first only 1% of the people, and you watch the errors
Users:c@0,0 | Load balancer:lb@1,0 | Version 1:s@2,0
Version 2:hl@2,1
Users > Load balancer
Load balancer > Version 1: 99%
Load balancer => Version 2: 1%
::

::stack Three ways to bring out a new version
cols: Way | Good | Careful
{tcp} **Rolling** | Needs no additional machines | For a while old and new run side by side
{eth} **Canary** | Only a few people meet a mistake | You must really watch the numbers
{good} **Blue-green**: two complete systems and one switch | Back within seconds | Twice the machines
::

And a **feature flag** is a switch inside the program. The new code is there, but it sleeps. You can wake it up for ten people, and put it to sleep again without a new version.

### The database does not change with you
Old and new version use the **same** database. If the new version renames a column, the old one breaks at once. So go in small steps, and each step must be fine for both. This is called a **migration**:

::steps Renaming a column without a stop
Add | The new column is there. Nobody uses it yet
Write both | The program writes the old and the new column
Copy | A worker fills in the old rows, slowly
Read the new one | If something is wrong, go back to the old one
Remove | Weeks later the old column goes away
::

## How much failure is allowed?
::stack Three short words
cols: Word | Means | Example
{plain} **SLI** (indicator) | What you measure | Share of requests that are good and under 300 ms
{good} **SLO** (objective) | Your own goal | 99.9% in 30 days
{hot} **SLA** (agreement) | A promise to customers, with money behind it | Below 99.5% you get 10% back
::

A goal of 99.9% also says: 0.1% **may** go wrong. With 10 million requests a month, 10,000 may fail. This is your **error budget**. Is there some left? Then bring out new things. Is it used up? Then first make it stable.

## The official words
| They say | It means |
| **Redundancy, failover** | More than one of each, and the spare takes over |
| **Fault tolerance** | It goes on although a part is broken |
| **Availability zone** | A building of its own, with its own power |
| **Graceful degradation** | A simpler page instead of no page |
| **Chaos engineering** | Breaking parts on purpose, to see if the rest holds |

!! I put my finger on each box and ask: what if this one dies? What exists only once gets a twin in another building.
!! I plan the room as well: if one of three dies, the other two must carry everything.
!! Most failures come from changes. So a new version goes to 1% first, and the way back is prepared.

?? What does "single point of failure" mean?
A part that exists only once and stops everything when it dies.
?? Four servers. How busy may each be, so that one may die?
At most 75%. The other three then carry everything.
?? What is a canary?
A new version that first gets only 1% of the users, while you watch the errors.
?? Why can you not simply rename a column in the database?
The old version of the program is still running and needs the old name.
?? What is an error budget?
The failures that your goal allows. As long as some of it is left, you may take risks.
