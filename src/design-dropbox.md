title: Design Dropbox together
sum: A folder that is the same on all devices and can be shared. We design it step by step, with a stop before each decision. 1 EB of files, and not one of them may get lost.
words: design dropbox google drive onedrive guided shared folder metadata notification cost cold storage
---
You know the idea with the blocks. Now build the whole service around it. At each "Stop" think for a moment, say your answer aloud, and then read on.

> note: The question|"Design a service like Dropbox. I have a folder, and it is the same on all my devices. I can share it with others."

## 1. Ask
::stack What we agree on
cols: What it must do | How well
{plain} A file in the folder appears on all my devices | Within some seconds
{plain} It works without internet | The changes are sent later
{plain} Share a folder | To read only, or to write too
{plain} Old versions | Of the last 30 days
{good} Never lose a file | This is more important than everything else
::

"Writing in the same document at the same time is another question, I leave it out." You will meet it on day 13.

## 2. Rough numbers
::steps 100 million people
Files | 100 million × 10 GB | 1 EB, a million TB
Facts about the files | 100 million × 2,000 files × 500 bytes | 100 TB
Changes | 100 million × 10 a day / 100,000 | 10,000 per second
At the peak | three times as much | 30,000 per second
::

> tip: Stop|Two very different mountains of data. Which store do you take for each of them?

::bars The large part and the small part
scale: log
All blocks | 1,000,000 TB | 1000000 | hot
All facts | 100 TB | 100 | good
::

The blocks: **object storage**, nothing else can hold 1 EB. The facts: names, folders, versions, rights. If a folder is moved, everything in it must move or nothing. So **SQL** with transactions, and because 100 TB do not fit on one machine, cut into about 50 shards of 2 TB.

## 3. API and data
::note Four calls
POST /files/12/versions { "after": 1, "blocks": ["a81f", "41aa"] } || "I have a new version." Answer: these blocks are missing, here are the links
GET /files/12 || the list of the blocks, with links for loading
GET /folders/7/changes?after=1041 || the diary: what is new?
POST /folders/7/members { "person": "ben", "right": "read" } || share the folder
::

::tables Four small tables
[files] id, folder, name, version
12, 7, plan.pdf, 2 !ok
[versions] file, version, blocks
12, 1, a81f 77b0
12, 2, a81f 41aa !ok
[members] folder, person, right
7, Anna, write
7, Ben, read
[diary] folder, number, what
7, 1042, plan.pdf is new !ok
::

> tip: Stop|50 shards. By which column do you cut these tables?

By the **folder**. Then a file, its versions, the members and the diary of one folder lie on the same machine, and a change needs only one normal transaction. If you cut by person, a shared folder would lie on many shards.

## 4. The drawing
::flow Small facts on top, open line in the middle, large blocks below
Laptop:c@0,1 | App servers:s@1,0 | Facts, SQL:db@2,0
Line servers:s@1,1 | Queue:q@2,1
File storage:st@1,2
Laptop > App servers: lists
Laptop <> Line servers: open line
Laptop => File storage: blocks of 4 MB
App servers > Facts, SQL
App servers > Queue: news
Queue > Line servers
::

The large blocks go directly into the storage. Our servers see only short lists. And the line servers do nothing but call "there is something new".

> tip: Stop|A good part of the work happens on the laptop itself. What must the small program there do?

::steps The program on the laptop
Watch | the operating system tells it when a file has changed
Wait two seconds | until the file is saved completely
Calculate | cut into blocks, make the names
Compare | with its own small list of the last known version
Send | first the missing blocks, then the list
No internet? | put the change on a waiting list, and send it later
::

## 5. Go deep
### A folder with 1,000 members
Ben changes a file in a large shared folder. Do we write the news into 1,000 personal diaries?

::cells One diary for the folder, one bookmark for each device
row Diary of folder 7: 1037, 1038, 1039, 1040, 1041, 1042:new
ptr 1: Cara's tablet
ptr 3: Anna's laptop
ptr 5: Ben's laptop
::

No. You know the answer from the group chat: write it **once**, and everybody has a bookmark. The line servers call those who are online. The others ask when they come back.

### Monday morning, nine o'clock
Twenty million laptops are opened within an hour. Each one asks "what is new?" That is 20 million / 3,600 = about 5,600 questions per second, and nearly all answers are "nothing". So the newest number of each folder lies in the cache. Only if it is larger than the bookmark, we go to the database.

### Never lose a file
::stack Four walls
cols: The danger | The wall
{plain} A disk or a whole building dies | The storage keeps pieces in several buildings (day 6)
{plain} A block gets damaged silently | Its name is its check sum. After loading, calculate it again and compare
{plain} Anna deletes the wrong folder | The bin keeps it for 30 days
{plain} Our own tidy-up has a mistake | It only marks blocks first. The real deleting comes a week later
::

### The bill
1 EB at about 2 cents for each GB and month: **20 million dollars every month**. This is a design question too.

::bars Million dollars a month, an example
Everything as it is | 20 | 20 | hot
Every content only once, say a third less | 13 | 13.3 |
80% of it into the cool storage at half the price | 8 | 8 | good
::

Most files are never opened again after the first weeks. So the second step is the easiest money you can save.

### When something breaks
::stack Four bad days
cols: What happens | What we do
{plain} The line breaks in the middle | Blocks that have arrived are done. Go on with the missing ones
{plain} The message "something is new" is lost | The device asks by itself every few minutes too
{plain} Two people change the same file | The second gets a "no", and both files stay
{plain} A shard of the database is down | Its follower takes over. The files on the laptop work all the time
::

## 6. Finish
1. "The weakest point is the tidy-up job, because it deletes. So it is slow, it marks first, and it is watched."
2. "I measure the time from saving on the laptop to the arrival on the phone."
3. "With more time I would talk about very large companies, and about searching inside the files."

## The official words
| They say | It means |
| **Metadata service** | Knows which pieces make which file |
| **Long polling, push notification** | How the other devices hear of a change |
| **Cursor** | "Give me what changed since this" |
| **Strong consistency** | The list of files must be right at once |
| **Cold storage** | Old versions at the cheap place |

!! Two kinds of data: huge blocks in the object storage, small exact facts in SQL.
!! I cut the database by folder, so that a change is one transaction on one shard.
!! One diary for each folder, one bookmark for each device. So sharing with 1,000 people costs one write.

?? Why is SQL right for the facts?
Moving a folder, rights and versions must be all or nothing.
?? Why cut by folder and not by person?
A shared folder belongs to many people. By folder everything about it lies on one shard.
?? A folder has 1,000 members. How often is a change written?
Once, into the diary of the folder. Each device has its own bookmark.
?? How do you notice that a block was damaged?
Its name was calculated from its content. Calculate it again. If the name is different, take another copy.
?? How do you save money with 1 EB?
Store the same content only once, and move blocks that nobody opens to the cool storage.
