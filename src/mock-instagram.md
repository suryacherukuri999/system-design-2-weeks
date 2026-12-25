title: A full mock interview: Instagram
sum: The question that comes most often, as a complete talk of 45 minutes. Cover the answers and say your own first. At the end you see what the interviewer writes down.
words: mock interview instagram dialogue photo sharing app example transcript model answer
---
One whole talk, from the first question to the last sentence. You know every part of it already. What you practise now is the speaking: short sentences, numbers with a meaning, and a reason for each box.

> ex: How to use this page|Put a sheet of paper over the screen. Read what the interviewer says, and answer aloud, in your own words. Only then look. Is your answer different? That is fine, as long as you can give a reason.

## Minutes 0 to 5: asking
> note: Interviewer|"Please design Instagram."

> tip: You|"Gladly. Instagram can do a hundred things, so may I choose? I suggest three: post a photo, see a start page with the photos of the people I follow, and like a photo. Stories, messages, comments and search I would leave out."

> note: Interviewer|"Fine. Perhaps we come back to one of them."

> tip: You|"How many people use it, and where do they live?"

> note: Interviewer|"100 million people a day, from all over the world."

> tip: You|"And what is more important: that the start page always opens, or that every new photo is on it at once?"

> note: Interviewer|"What do you think?"

> tip: You|"It must always open. If a photo comes ten seconds late, nobody notices. But a photo that somebody has posted may never get lost."

> warn: Did you notice?|"What do you think?" is a normal answer. Then they want a decision **and** a reason from you. Do not ask back.

::stack What stands on the board after five minutes
cols: What it must do | How well
{plain} Post a photo | Never lost, may appear ten seconds late
{plain} Start page: newest photos of the people I follow | Under 200 ms, and it always opens
{plain} Like a photo | Counts once per person
{ip} Left out | Stories, messages, comments, search
::

## Minutes 5 to 8: rough numbers
> tip: You|"I assume that each person opens the app ten times a day, and that one in five posts a photo. I make one photo, with all its sizes, 3.5 MB."

::steps Four sums, spoken aloud
Start pages | 100 million × 10 / 100,000 | 10,000 per second, 30,000 at the peak
New photos | 20 million / 100,000 | 200 per second, 600 at the peak
Space | 20 million × 3.5 MB | 70 TB a day, about 25 PB a year
On the line | 10,000 pages × 10 photos × 200 KB | 20 GB, so 160 Gbit per second
::

> tip: You|"Three things follow from this. People look 50 times more often than they post, so I prepare the start pages. 25 PB a year belong into file storage, never into a database. And 160 Gbit per second cannot come from my own servers, so I need a CDN."

> warn: Did you notice?|Three minutes, four sums, and each one ends in a decision. Without the three sentences at the end the sums would be worth nothing.

## Minutes 8 to 12: calls and tables
> tip: You|"I need three calls. The first one does not carry the photo. It gives back a signed link, and the phone sends the photo straight into the file storage."

::note Three calls
POST /posts { "text": "Rain in Rome" } || 201: post 901, state "waiting", and a signed link for 10 minutes
GET /feed?limit=10&after=880 || the next ten photos, older than post 880
PUT /posts/901/like || PUT, because twice is the same as once
::

::tables Three tables
[posts] id, author, text, state
901, 2, Rain in Rome, waiting !hot
899, 5, Lunch, ready !ok
[follows] who, whom
1, 2
1, 5
[likes] person, post
1, 899
::

> note: Interviewer|"200 new posts per second. Do you need shards for that?"

> tip: You|"Not for the speed, one database can take about 5,000 writes per second. For the space, later: 10 GB of facts a day are 18 TB after five years. So I begin with one leader and its followers. But I choose the number of a post in such a way that I can cut the table one day without changing any number."

::cells The number of a post has three parts
row What: time:ok, shard of the author:hot, counter:cool
row Bits: 41, 13, 10
note: Sorted by number means sorted by time, and the middle part says where the post lies
::

> warn: Did you notice?|"Do you need shards?" was a small test. Many people say yes, because shards sound clever. The better answer: not yet, here is the number, and this is how I prepare for it.

## Minutes 12 to 25: the drawing
> tip: You|"There are two ways through the system. First: Ben posts a photo."

::flow Way 1: Ben posts. He waits only for steps 1 to 3
Ben:c@0,0 | App servers:s@1,0 | Posts:db@2,0
File storage:st@0,1 | Queue:q@1,1 | Workers:w@2,1
Small sizes:st@1,2 | Lists in Redis:hl@2,2
Ben > App servers: 1. new post
App servers > Posts: 2. waiting
Ben > File storage: 3. photo
File storage > Queue: 4. it is here
Queue > Workers
Workers > Posts: 5. ready
Workers > Small sizes
Workers => Lists in Redis: 6. into 200 lists
::

> tip: You|"When the photo has arrived, the storage puts a message into the queue. Workers make three small sizes and set the post to 'ready'. Then they put its number into the ready lists of Ben's followers. On average that is 200 lists for each post, so 40,000 small writes per second. Redis can do this easily, on a few machines."

> note: Interviewer|"Ben closes the app after step 1. What now?"

> tip: You|"Then the post stays 'waiting', and nobody ever sees it. A small job throws away what is still waiting after a day."

> tip: You|"The second way: Anna opens the app. Her list is ready, so this is quick."

::flow Way 2: Anna opens the app
Anna:c@0,0 | App servers:s@1,0 | Lists in Redis:hl@2,0
CDN:cache@0,1 | Posts in the cache:cache@2,1
Small sizes:st@0,2 | Posts:db@2,2
Anna > App servers: my page
App servers => Lists in Redis: ten numbers
App servers > Posts in the cache: ten posts
App servers ~> Posts: only if missing
Anna > CDN: photos
CDN ~> Small sizes: only if missing
::

> note: Interviewer|"You said under 200 ms. Do you reach that?"

::lanes The first 250 ms on Anna's phone
x: 0 ms, 50 ms, 100 ms, 150 ms, 200 ms, 250 ms
lane Texts and names :: 0-0.75 there:cool; 0.75-1.25 work:warm; 1.25-2 back:cool; 2-5 on the screen:ok
lane Photos 1 and 2 :: 2-3.6 from the CDN:cool; 3.6-5 on the screen:ok
lane Photos 3 to 10 :: 3.6-5 in the background:dim
::

> tip: You|"Yes. The way there and back takes about 75 ms, if a data centre stands on her continent. Our work is two quick looks into memory, with everything around them 25 ms. She sees only two photos at first, so the app loads these two first."

## Minutes 25 to 42: going deep
> note: Interviewer|"A singer with 40 million followers posts a photo."

> tip: You|"That is the weak place of my picture. 40 million list writes would take more than a minute, and everybody else would wait. So for accounts with more than 100,000 followers I do not fill any lists. Whoever opens the app gets the newest posts of their stars from the cache, and we merge."

::cells Anna's page comes from two places
row Her ready list: 907:ok, 902:ok, 899:ok
row Posts of her stars: 905:hot, 880:hot
row What she sees: 907:ok, 905:hot, 902:ok, 899:ok, 880:hot
::

> note: Interviewer|"And in the moment when Ben gets his follower number 100,001?"

> tip: You|"Good question. From the next post on he is not pushed any more. His old posts still stand in the lists. So for a while a post can come from both places. When I merge, I throw out doubles by the number of the post. Nothing is missing, and nothing is seen twice."

> note: Interviewer|"All right. Now the likes."

> tip: You|"First the size. I guess 20 likes per person a day: 2 billion a day, 20,000 per second. That is too much for one SQL database. So here I do need shards, from the first day. Cut by what? Let me compare."

::stack Cut the likes by post, or by person?
cols: The question | By post | By person
{plain} A star's photo gets 50,000 likes a second | All go to one shard | They spread over all shards
{plain} "Which of these ten photos did I like?" | Up to ten shards | One shard
{plain} "Who liked this photo?" | One shard | All shards
{good} My choice | no | yes
::

> tip: You|"By person. Every start page asks the second question, 10,000 times per second. The third one is rare. For it I would keep a second copy, sorted by post."

> note: Interviewer|"And the number under the photo?"

> tip: You|"I never count rows. Each new like also becomes a message, and a worker adds up: all likes for one photo in one second become one change. So the number may be some seconds old. But whether **I** liked it comes from my own row, and that is right at once."

::seq Anna taps the heart twice
Anna's phone | App server | Likes, her shard | Queue
0: the heart turns red at once
0>1: like 901
1>2: new row: Anna, 901
2+>1: 1 row is new
1>3: 901, plus 1
0>1: like 901 || the second tap
1>2: new row: Anna, 901
2=>1: exists already || so no message, and the number stays right
1+>0: fine
::

> note: Interviewer|"The app server dies between the row and the message."

> tip: You|"Then the number is one too low. For money I would never accept that, there I would use an outbox. For likes I accept it, and once a night a job counts the rows again and repairs the number."

> warn: Did you notice?|"I accept that, because ..." is a strong sentence. You know the mistake, you know the cure, and you say why it is not worth its price here.

> note: Interviewer|"Ben deletes his photo. What has to happen?"

> tip: You|"Let me go through all places where it lies."

::steps Deleting, the most important first
The row | the state becomes "deleted", and the copy in the cache goes away | at once
The lists | nothing. A deleted post is left out when the page is put together | nothing to do
The CDN | "forget this file", for each size | within seconds
The files | a worker deletes the photo and all small sizes | within days
::

> note: Interviewer|"One last thing. The Redis with all the lists is gone."

> tip: You|"First, that should hardly happen: each machine has a copy that takes over. If everything is gone, I can build a page from the posts table, but that is slow. 30,000 per second of these would kill the database too. So I let only some hundred per second through. The others see the page that is still on their phone, and workers fill the lists again, first for people who are online."

## Minutes 42 to 45: the end
> note: Interviewer|"We have two minutes left."

> tip: You|"Then I sum up. Two ways: posting goes over a queue, reading is one ready list. The workers are the weak place. If they are slow, photos come late, so I watch how old the oldest message in the queue is. For the start page I watch errors, p99, and how often the cache has the answer."

> tip: You|"With more time I would look at private accounts. There the links to the photos must be signed as well. Otherwise everybody who has the link can see the photo."

> note: Interviewer|"Thank you. Do you have a question for me?"

> tip: You|"Yes. Which part of your system would you build differently today?"

## What the interviewer writes down
::stack A very good result, and why
cols: Point | What was seen
{good} Asks and leaves out | Three functions, four things left out aloud
{good} Numbers that decide | CDN, file storage and ready lists follow from them
{good} Does not build too much | One database for the posts, shards only for the likes
{good} Goes deep | Stars, the border, double taps, deleting
{good} Weighs up | "For likes I accept that, for money I would not"
{eth} Could be better | Says little about several regions, although people live all over the world
::

> ex: You do not have to be this good|Nobody says all of this. If you have the two ways, the ready lists, the stars, and one more deep place, that is already a good interview.

!! There are two ways: posting goes over a queue into ready lists, reading is one look into memory.
!! Not yet. One database can take this. But I prepare for the day when it cannot.
!! I know this small mistake. Here I accept it, because the cure costs more than it is worth.

?? Why does the first call not carry the photo?
Then every byte would go through the app servers. With a signed link the phone sends it straight into the file storage.
?? Why are the likes cut by person and not by post?
The likes of a star's photo spread over all shards, and "did I like these ten photos?" is one look into one shard.
?? Why can a post appear in the ready list and among the stars at the same time?
When somebody crosses the border of 100,000 followers. Doubles are thrown out by the number of the post.
?? Which numbers led to the CDN and to the file storage?
160 Gbit per second for the photos, and 25 PB a year.
?? What do you do when the interviewer asks "What do you think?"
Decide, and say the reason in one sentence.
