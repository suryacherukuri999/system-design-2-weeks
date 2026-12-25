title: Solution: YouTube
sum: 3.6 PB a day, 210 Tbit per second, and yet a simple drawing. The full answer in six steps, with uploading, converting, the CDN and the counting of views.
words: youtube netflix solution video view count design answer
---
## 1. Ask (3 minutes)
"People upload videos and watch them on all devices. A video may take some minutes until it is ready. Watching must start within 2 seconds and must not stop. Live, comments and suggestions I leave out. Views are counted, but the number may be a bit old. Good?"

::stack What we agreed on
cols: What it must do | How well
{plain} Upload a video | Large files, also on a bad line. Ready after some minutes
{plain} Watch it on any device | Starts in under 2 seconds, never stops
{plain} Show the number of views | May be some minutes old
::

## 2. Rough numbers (5 minutes)
::steps The space
Uploaded | 500 hours each minute × 60 × 24 | 720,000 hours a day
One hour in five sizes | from 240p to 1080p | about 5 GB
New every day | 720,000 × 5 GB | 3.6 PB
::

::steps The traffic
Watched | 1 billion hours a day / 24 | 42 million people at any moment
Each one | a good picture | 5 Mbit per second
Together | 42 million × 5 Mbit | 210 Tbit per second
::

"Two things follow. Only object storage can hold this. And no data centre can send 210 Tbit per second. So the CDN is the heart of the design, not a decoration."

## 3. API and data (3 minutes)
::note Four calls
POST /videos { "title": "My lamp", "size": "5 GB" } || the answer: number 77 and signed links for the parts
POST /videos/77/complete || all parts are there. Answer: 202 Accepted
GET /videos/77 || title, state, views, and the address of the list
GET cdn.../v77/list || the player loads this from the CDN, and all pieces too
::

::tables Small facts. The large bytes lie in the file storage
[videos] id, owner, title, state, list
77, Anna, My lamp, ready, v77/list !ok
78, Ben, Cat, converting, not yet !warm
[views] video, sum
77, 48210
::

"1 KB for each video. 10 billion videos are 10 TB: some shards, and a cache in front, because popular videos are asked for all the time."

## 4. The drawing (8 minutes)
::flow Coming in above, going out below
Anna:c@0,0 | Raw videos:st@1,0 | Queue:q@2,0 | Workers:w@3,0
App servers:s@1,1 | Facts about videos:db@2,1
Ben:c@0,2 | CDN:hl@1,2 | Finished pieces:st@3,2
Anna => Raw videos: 5 GB
Anna > App servers: may I?
App servers > Facts about videos
Raw videos > Queue
Queue > Workers
Workers > Finished pieces: small files
Finished pieces > CDN
CDN => Ben: pieces
Ben > App servers: which list?
::

"Above, a video comes in: directly into the storage, then through a queue to the workers. Below, it goes out: the player of Ben asks my server only for the facts, and loads everything else from the CDN. The two halves share only the storage. If the workers are slow, nobody who is watching notices it."

## 5. Go deep (11 minutes)
### Uploading 5 GB
"The phone cuts the file into 625 parts of 8 MB and sends them directly into the storage, with signed links. After a break it asks which parts have arrived. My servers never see the bytes."

### Converting
"The video is cut into pieces of 6 seconds. Each piece in each size is one small job of 2 seconds."

::flow One hour of video: 3,000 small jobs
Cutter:hl@0,1 | Queue:q@1,1
Worker 1:w@2,0 | Worker 2:w@2,1 | Worker 100:w@2,2
All ticked? Write the list:ok@3,1
Cutter > Queue: 3,000 jobs
Queue > Worker 1
Queue > Worker 2
Queue > Worker 100
Worker 1 > All ticked? Write the list
Worker 2 > All ticked? Write the list
Worker 100 > All ticked? Write the list
::

"A hundred machines need a minute for it. If one dies, its job comes back. The file has a fixed name, so doing it twice is no harm. The small size is made first, so that people can watch after a minute."

### It never stops
"The player loads the list, begins with a small piece, measures the speed and chooses the next size by itself. It keeps about 30 seconds in reserve."

::plot The reserve swallows a bad moment
x: seconds
y: reserve in seconds
xt: 0, 10, 20, 30, 40, 50, 60
yt: 0, 10, 20, 30
line [good]: 0 0, 8 24, 14 30, 24 30, 36 18, 42 24, 48 30, 60 30
mark 36 18 b: the line was bad for 12 seconds, nobody noticed
::

### What lies where in the CDN?
"A small part of the videos makes most of the traffic. These lie in every city. Rare ones come through the middle store from our storage. Pieces never change, so they may be kept for a year."

::bars Who sends the 210 Tbit per second?
CDN near the people | 95% | 95 | good
Middle store | 4% | 4 |
Our own storage | 1%, still 2 Tbit/s | 1 | hot
::

"To save money: videos that nobody watches get only two or three sizes, and move to the cheap storage."

### Counting views
"A hit gets 100,000 views per second. One UPDATE each would kill the row. So the players send events, and a stream adds them up."

::flow Collect, add up, write seldom
Players:c@0,0 | Kafka:q@1,0 | Flink, sums of 10 seconds:w@2,0 | Views:db@3,0
Players > Kafka: seen
Kafka > Flink, sums of 10 seconds
Flink, sums of 10 seconds > Views
::

"Creators are paid by views. So at night a batch job counts again, exactly, and takes out robots."

### When something breaks
::stack Four bad days
cols: What happens | What Ben sees
{plain} A worker dies | Nothing. The small job goes back into the queue
{plain} One CDN place is down | The player gets addresses in the next place
{plain} The line gets worse | A smaller size for the next piece
{plain} Our database is down | Running films go on, because they come from the CDN
::

## 6. Finish (2 minutes)
1. "The weakest point is a sudden hit: a video that nobody watched yesterday, and millions today. The middle store protects our storage from it."
2. "I watch what the players report: time to start, and number of stops. And the age of the oldest job in the queue."
3. "With more time I would talk about live video, and about finding copies of films that somebody else owns."

## Compare with your sheet
::stack One point for each line
cols: Did you have it? | Why it matters
{good} 3.6 PB a day, 210 Tbit per second | They decide everything else
{good} Upload in parts, past the servers | 5 GB over a home line will break
{good} Pieces of 6 seconds in several sizes | Makes converting quick and watching smooth
{good} The player chooses, not the server | The most asked detail
{good} CDN with 95 of 100 requests | Nothing else can carry this traffic
::

## The official words
| They say | It means |
| **Transcoding pipeline** | From the upload to all the qualities, step by step |
| **Adaptive bitrate** | The player changes the quality to fit your network |
| **Metadata** | Title, length, owner: everything but the film |

!! Two halves: coming in through storage, queue and workers, going out through the CDN.
!! Each piece is a small, unchanging file. This is good for the workers, for the player and for the CDN.
!! The player measures and chooses. My servers only answer small questions.

?? How much new space is needed each day?
720,000 hours × 5 GB, about 3.6 PB.
?? Why can the pieces stay in the CDN for a year?
They never change. A new version gets a new name.
?? What happens if the workers are too slow for an hour?
New videos are ready later. Nobody who is watching notices anything.
?? How do you count 100,000 views per second?
Events into Kafka, a stream adds them up, and only the sums are written.
?? The database is down for five minutes. What still works?
All running films, because the pieces come from the CDN. Only new searches and new pages fail.
