title: Solution: the news feed
sum: The full answer in six steps: 90,000 page views per second, a ready list for every person, the mixed way for stars, the order by interest, and scrolling without seeing a post twice.
words: news feed solution instagram twitter x home timeline ranking likes design answer
---
## 1. Ask (3 minutes)
"People post photos, follow others, and see the newest posts of everybody they follow. I concentrate on this start page. Comments, messages and advertising I leave out. The page must be quick, and it must never be down. A post may appear some seconds late. Fine?"

::stack What we agreed on
cols: What it must do | How well
{plain} Post a photo with a text | 50 million a day
{plain} Show the start page | 300 million people, 10 times a day, under 200 ms
{plain} Be there | An old page is better than no page
::

## 2. Rough numbers (4 minutes)
::steps Reading wins by far
Page views | 300 million × 10 = 3 billion a day | 30,000 per second
At the peak | three times as much | 90,000 per second
New posts | 50 million a day | 500 per second
Into the lists | 500 posts × 300 followers | 150,000 small writes per second
::

"60 times more reading than posting. So I do the work when somebody posts, and reading becomes one quick look."

"The photos: 50 million × 200 KB for the small version are 10 TB a day. They go into file storage, with a CDN in front. The database never sees them."

## 3. API and data (4 minutes)
::note Two calls carry everything
POST /posts { "photo": "p/81f3.jpg", "text": "Lunch" } || the photo itself went up before, with a signed link
GET /feed?limit=20 || the newest 20, and a cursor
GET /feed?limit=20&after=899 || the next 20, older than post 899
::

::tables Three tables. The first column says which shard has the row
[posts] id, author, text, photo
901, 2, Good morning, p/77aa.jpg
902, 5, Lunch, p/81f3.jpg
[follows] who, whom
1, 2
1, 5
[users] id, name, followers
2, Ben, 300
5, A singer, 40 million
::

"The post ids are sorted by time, a Snowflake number. So a larger number is a newer post. And I keep `follows` a second time, sorted by `whom`, because the workers ask: who follows Ben?"

## 4. The drawing (8 minutes)
::flow Posting: the lists are filled in the background
Ben:c@0,0 | App servers:s@1,0 | Queue:q@2,0 | Workers:w@3,0
File storage:st@0,1 | Posts:db@1,1 | Lists in Redis:hl@3,1
Ben > File storage: photo
Ben > App servers
App servers > Posts: 1. save
App servers > Queue: 2. post 907
Queue > Workers
Workers => Lists in Redis: 300 writes
::

"Ben waits only for step 1 and 2, some milliseconds. The workers ask who follows Ben, and put 907 into 300 lists."

::cells The list of Anna: only numbers, the newest first, at most 800
row Anna: 907:new, 902:ok, 901:ok, 899:ok, 893, 890, ...
::

"How much memory? 300 million lists × 800 numbers × 8 bytes = **2 TB**. That is some dozens of Redis machines, cut by the number of the user. Whoever was not here for a month has no list. It is built again when they come back."

::flow Reading: one look, then the posts
Anna:c@0,1 | App servers:s@1,1
Lists in Redis:hl@2,0 | Posts in the cache:cache@2,1 | Posts:db@2,2 | CDN:cache@0,2
Anna > App servers: /feed
App servers => Lists in Redis: 20 numbers
App servers > Posts in the cache: 20 posts
App servers ~> Posts: only if missing
Anna > CDN: photos
::

## 5. Go deep (11 minutes)
### The stars
"A singer with 40 million followers: with 500,000 writes per second this takes 80 seconds, and all others wait. So for accounts with more than 100,000 followers I do not fill any lists. I save the post once. Whoever opens the page fetches the newest posts of the few stars they follow."

::seq Anna opens the app, in the mixed way
Anna | App server | Lists in Redis | Posts of stars (cache)
0>1: my start page
1>2: my ready list
2+>1: 907, 902, 901 ...
1>3: newest posts of my 5 stars
3+>1: 905, 880
1: merge: 907, 905, 902 ...
1+>0: 20 posts, after 60 ms
::

"The posts of a star are asked for by millions, so they are hot keys. Each app server keeps them in its own memory for a second."

### The next 20 posts
"Page numbers are dangerous here. While Anna reads, new posts come in on top, everything moves down, and she sees some posts twice. So I use a cursor: give me 20 that are older than 899."

::cells With "skip 3" Anna sees 899 a second time
row When you started: 902:ok, 901:ok, 899:ok, 893, 890
row A minute later: 907:new, 902:dim, 901:dim, 899:hot, 893
brace 0-2: skipped
::

### The most interesting first
"By time is a good start. Today most apps sort by what will probably interest you."

::flow From 1,000 to 20
Collect 1,000:s@0,0 | Keep 200:s@1,0 | Points from a model:hl@2,0 | Best 20, mixed:ok@3,0
Collect 1,000 > Keep 200
Keep 200 > Points from a model
Points from a model > Best 20, mixed
::

"The points come from simple questions: how often does Anna look at this person, how new is it, do others like it? If the model is down, I show the newest first. The page must always come."

### Likes
"A post of a star gets 50,000 likes per second. Not one write each. I collect them in memory and write one sum per second. The number may be a bit old. But 'did **I** like this?' must be right at once, so it is stored on its own: the pair of person and post."

### When something breaks
::stack Four bad days
cols: What happens | What Anna sees
{plain} The lists in Redis are gone | The page is put together on the spot. Slower, but it works
{plain} The queue is long | New posts appear a minute later
{plain} Ben deletes a post | It is skipped when showing. Nobody searches through the lists
{plain} Anna stops following Ben | His posts are left out when showing, the list is cleaned later
::

## 6. Finish (2 minutes)
1. "The weakest point is the queue with its workers. If they are slow, posts are late, but nothing is lost. I watch how many packages are waiting."
2. "I also watch the time of GET /feed at p99, and the hit rate of the cache for posts."
3. "With more time I would talk about several regions: the lists are built in the region where the person lives."

## Compare with your sheet
::stack One point for each line
cols: Did you have it? | Why it matters
{good} 60 times more reading than writing | The reason for the ready lists
{good} Two paths, and a queue in the middle | Ben does not wait for 300 writes
{good} Lists with numbers, not with posts | 2 TB instead of hundreds, and deleting is easy
{good} The mixed way, with a border | This is what they wait for
{good} A cursor for scrolling | Shows that you have thought about real use
::

## The official words
| They say | It means |
| **Timeline (home feed)** | The list you see |
| **Social graph** | Who follows whom |
| **Ranking** | Which post stands on top |
| **Cursor pagination** | Go on after the last post you saw |
| **Hybrid fan out** | Push for most, pull for the famous |

!! Every person has a ready list of post numbers in Redis. So the start page is one read, plus 20 posts from the cache.
!! Normal people push into the lists, stars are pulled when somebody reads. My border is about 100,000 followers.
!! If the lists are gone, I build the page on the spot. Slower is better than empty.

?? Why does Ben not wait until all lists are filled?
It is 300 writes, or many more. The queue takes the task, and workers do it in the background.
?? How much memory do the lists need?
300 million × 800 numbers × 8 bytes, about 2 TB.
?? Why do the lists hold numbers and not whole posts?
A changed or deleted post is right everywhere at once, and it needs much less memory.
?? Why are the posts of stars a problem also when reading?
Millions ask for the same few posts. These are hot keys, so each app server keeps them for a second.
?? What do you do if the interviewer says "make it sorted by interest"?
Collect perhaps 1,000 posts, filter roughly, give points with a model, and mix the best 20. If the model fails, show the newest first.
