title: One system in many countries
sum: Anna sits in India, the servers stand in the USA. Moving servers is easy. Moving data is hard. Four setups from simple to difficult, and what happens when a whole region fails.
words: multi region multi-region geo distributed active active home region disaster recovery conflict gdpr data residency spanner
---
A language app has its servers in Virginia, in the east of the USA. Anna sits in Mumbai. Each question travels half around the world and back: about 200 ms. If opening a lesson needs five such trips one after the other, she waits a **full second** before anything has been calculated.

::stack Three good reasons for a second region
cols: Reason | Ask yourself
{good} People are far away | Where do they live? Does half a second matter?
{hot} A whole region can fail | It is rare, but it has happened to every large cloud. May you be gone for hours?
{ip} The law, or a customer (**data residency**) | Must the data of Europeans stay in Europe? (Ask people who know the law)
::

Running in several regions is called **multi-region**. It is expensive and difficult. Most products live well in **one** region with three zones and good backups. So ask for the reason first. Interviewers like that.

## The easy part and the hard part
App servers remember nothing, so they can stand anywhere. DNS sends each person to the nearest region (day 2). So much for the easy part. What is hard is **the data**. A copy in the next building follows within a millisecond. A copy on the other side of the world needs 200.

::seq The question behind everything: wait for the far copy?
Anna | Mumbai | Virginia
--- wait: safe but slow
0>1: save
1>2: copy
2+>1: I have it
1+>0: saved, 210 ms
--- do not wait: quick, but a risk
0>1: save
1+>0: saved, 10 ms
1~>2: copy, a moment later
::

You know this choice from day 5, and also the two numbers that belong to it: **RPO**, how much may be lost, and **RTO**, how long may you be gone.

## Setup 1: one works, one waits
::flow Virginia works, Frankfurt is ready
All people:c@0,0 | Virginia:s@1,0 | Leader:hl@2,0 | Frankfurt:s@1,1 | Follower:db@2,1
All people > Virginia
All people ~> Frankfurt: only if needed
Virginia > Leader
Leader ~> Follower: follows
Frankfurt -- Follower
::

Simple, and never a conflict. But Frankfurt costs money and does nothing, and Anna's way is as long as before.

## Setup 2: read near, write far
People read much more than they write. So every region gets followers for reading, and all writes go to one place.

::flow Reading is near, writing is far
Anna:c@0,0 | Mumbai:s@1,0 | Follower:db@2,0 | Virginia:s@1,1 | Leader:hl@2,1
Anna > Mumbai
Mumbai +> Follower: read, 2 ms
Mumbai => Virginia: write, 200 ms
Virginia > Leader
Leader ~> Follower: follows
::

The old problem comes back: Anna saves a new word, opens her list, and it is not there. The follower in Mumbai does not know it yet. The cure is from day 5: for a minute after writing she reads from the leader.

## Setup 3: everybody has a home
What if all regions may write? Then two people can change the same thing in two places, and somebody has to decide who is right. The trick that is used most: do not solve conflicts, **avoid** them. Each person gets one home region. All their data is written there, and nowhere else.

::flow One home for each person
Anna:c@0,0 | Mumbai:s@1,0 | Anna's data:db@2,0 | Ben:c@0,1 | Frankfurt:s@1,1 | Ben's data:db@2,1
Anna > Mumbai: writes
Mumbai > Anna's data
Ben > Frankfurt: writes
Frankfurt > Ben's data
Anna's data <> Ben's data: copies for reading
::

- Most people stay where they are. So nearly all writes are near.
- A **group** with people in both places gets one home as well, for example where it was made.
- If Mumbai fails, somebody else must take over the data of Anna. Until then she can only read.

It also fits the law: if the data of Europeans must stay in Europe, their home is Frankfurt.

## Setup 4: more than half must agree
For money there may be no conflict and nothing old. There are databases for this (Spanner, CockroachDB). A write counts when **more than half** of the regions have it. You know this majority from day 5.

::seq Two of three are enough
Virginia | Frankfurt | Mumbai
0>1: balance 40?
0>2: balance 40?
1+>0: yes, after 90 ms
0+: two of three have it. Saved
2+>0: yes, after 200 ms
::

Always right, but every write waits for a second region.

## Mix them
You need not decide once for everything. Decide for **each kind of data**. This table makes a very good impression:

::stack What goes where in the language app
cols: Data | Setup | Because
{hot} Payments | 4, more than half | Nothing may be wrong or old
{good} Profile, words that Anna has learned | 3, home | Quick, and only one place writes
{ip} Lessons, pictures | 2, read near | Read all day, changed once a week
{plain} "How many people learn today?" | Each region counts for itself, then add | A little late is fine
::

## A whole region fails
::steps What has to happen
Be sure | Ask from several places. Otherwise you switch because of **one** broken cable
Turn the signposts | DNS or anycast (day 2) send people elsewhere
New leader | A copy in another region takes over
Stop the old one | If it wakes up, it must not write. A [rising number](quorum.html) takes care of that
Go back slowly | Its data and caches must first catch up
::

Being ready for such a day is called **disaster recovery**. There must also be room for it. With three regions each one may be only two thirds full, as with the three servers of the last lesson. Then the most important sentence: **practise it.** Switch over on a quiet morning, every three months. A plan that nobody has ever tried has surprises in it.

## The official words
| They say | It means |
| **Active passive, active active** | One region waits, or all of them work |
| **Data residency (GDPR)** | People's data stays where the law wants it |
| **Conflict resolution** | What to do when both regions changed it |

!! App servers are easy to run everywhere. The data is hard, because waiting for a far copy costs 100 ms and more for each write.
!! I give each person a home region for writing. So there are no conflicts, and the others keep copies for reading.
!! I decide for each kind of data, and I practise the change to another region.

?? Name three good reasons for a second region.
People are far away, a whole region can fail, or the law wants the data in a certain country.
?? Anna saves a word and does not see it in her list. Which setup is this, and what helps?
Read near, write far. For a minute after writing she reads from the leader.
?? How does a home avoid conflicts?
The data of each person is written in one region only. So two regions never change the same thing.
?? Which data would you give to a database that needs more than half of the regions?
Money, licences, the last seat: everything that may never be wrong.
?? Why must you practise the change to another region?
An untried plan has surprises: missing rights, old copies, too little room.
