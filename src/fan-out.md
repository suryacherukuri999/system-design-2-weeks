title: Fan-out: one post, a million readers
sum: Do the work when somebody writes, or when somebody reads? Why both alone are wrong, and what famous people change.
words: fan-out on write fan-out on read push pull hybrid celebrity problem feed timeline followers
---
Anna posts a photo. She has 300 followers. Each of them has a start page on which the photo should appear. (Its other names are **feed** and **timeline**.) **One action, 300 places.** This is called **fan-out**, like the ribs of a fan.

The question is not **if** the work has to be done. The question is **when**.

> ex: The school newspaper|Either you put a copy on every desk in the morning: work for you, easy for the readers. Or you hang one copy in the hall, and everybody who wants to read walks there: easy for you, work for them.

## Way 1: work when somebody reads (pull)
In books this is **fan-out on read**.

::seq Ben opens the app
Ben | App server | Posts
0>1: my start page, please
1: Ben follows 400 people
1>2: newest posts of all 400
2+>1: 2,000 posts
1: sort by time, take 20
1+>0: here they are
::

Writing is as cheap as possible: the post is stored once. But each look costs 400 questions and a lot of sorting. And people look **very often**.

## Way 2: work when somebody writes (push)
In books this is **fan-out on write**. Everybody has a finished list in the cache. A new post is put into the lists of all followers.

::flow Anna posts, the lists are filled
Anna posts:c@0,1 | Workers:w@1,1 | List of Ben:cache@2,0 | List of Cara:cache@2,1 | List of Dev:cache@2,2 | Ben looks:c@3,0
Anna posts > Workers: post 987
Workers > List of Ben
Workers > List of Cara
Workers > List of Dev
Ben looks +> List of Ben
::

Now a look is **one** quick read. But one post means 300 writes, and some go to people who have not opened the app for a year.

::stack The two ways side by side
cols: Point | Work when reading | Work when writing
{good} A new post costs | 1 write | One write per follower
{hot} One look costs | Ask 400 people, sort | 1 read
{plain} Memory | Each post once | Its number in many lists
{plain} How fresh? | Always the newest | After some seconds
{plain} Work for nothing | None | For people who never look
::

Most apps are read far more often than written. So way 2 is the normal choice. Until somebody famous comes.

## The famous person
A singer has **40 million** followers. One post means 40 million writes. With 500,000 writes per second this takes **80 seconds**, and the posts of all others wait behind it. This is known as the **celebrity problem**.

::bars Writes for one post
Anna, 300 followers | 300 | 300 | good
A shop, 50,000 followers | 50,000 | 50000 |
The singer | 40,000,000 | 40000000 | hot
scale: log
::

## The solution: both
Normal people push, famous people pull.

::flow Normal people push, famous people pull
New post:c@0,0 | Many followers?:s@1,0 | Lists in the cache:cache@2,0 | Store it once:db@1,1 | Ben opens the app:c@0,2 | Put together:hl@1,2
New post > Many followers?
Many followers? > Lists in the cache: no
Many followers? > Store it once: yes
Ben opens the app > Put together
Put together > Store it once: newest of his 5 stars
Put together > Lists in the cache: his list
::

When Ben opens the app: take his finished list (one read) and add the newest posts of the few famous people he follows (perhaps five reads). Mix them by time. Done.

- **Where is the border?** Perhaps at 100,000 followers. It is only a setting.
- **People who are away:** do not fill the list of somebody who was last here two months ago. If they come back, build it once with way 1.

## In the background, please
Anna must not wait for 300 writes. Her photo is saved, she sees "posted", and the rest happens behind the scenes:

::seq Anna waits only for the first two steps
Anna | App server | Queue | Workers
0>1: new photo
1+>0: saved
1>2: Anna posted 987
3>2: next work
3: packages of 1,000
3: put 987 into each list
::

- **Packages.** 50,000 followers are 50 packages of 1,000. Many workers do them at the same time.
- **A worker dies in the middle?** The package is done again. Putting in the same number twice must change nothing. A sorted set in Redis does exactly that.

## Only the number, never the photo
In the lists stands only `987`. The post itself is stored **once**.

::tables A list and the posts
[list of ben] post, time
987, 18:04
950, 17:51 !hot
921, 17:20
[posts] post, author, state
987, Anna, ok
950, Dev, deleted !hot
921, Cara, changed
op look at each number, leave out deleted ones
::

That makes two things easy. **Changed?** Everybody sees the new text, because it is looked up each time. **Deleted?** Skip it when showing. You need not search through a million lists.

## The same idea in other places
::stack Fan-out is everywhere
cols: Where | How
{ip} A notification to 10 million people | Packages, and spread over some minutes. Otherwise all open the app at once
{good} A chat with 20 people | A copy into the box of each person
{plain} A channel with 100,000 people | Store it once, everybody reads there
::

You will meet the first one tomorrow, and the other two on day 8.

## The official words
| They say | It means |
| **Hybrid** | Push for most, pull for the famous |
| **Write amplification** | One post becomes very many writes |

!! Feeds are read far more often than written. So for normal people I do the work when they write, and for famous people when somebody reads.
!! The list holds only post numbers. Deleted posts are skipped when the list is shown.
!! Fan-out runs in the background in packages of 1,000, and doing a package twice changes nothing.

?? Why not simply do all the work when somebody reads?
People look very often. Asking 400 accounts and sorting each time is slow and expensive.
?? What is the problem with a singer who has 40 million followers?
One post becomes 40 million writes. That takes more than a minute and holds up all others.
?? How does the start page look in the mixed way?
The finished list of the person, plus the newest posts of the few famous accounts, mixed by time.
?? Anna deletes her photo. Must you remove it from all lists?
No. The lists hold only the number. When showing, deleted posts are skipped.
?? Ben starts to follow somebody new. What about the list he already has?
Copy the newest 20 posts of this person into it. From then on new posts come by themselves.
