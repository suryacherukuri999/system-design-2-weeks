title: Big files: up, without starting again
sum: A video of 5 GB needs half an hour, and somewhere on the way the line will break. Parts, a list of what has arrived, and a slip with a number for work that takes minutes.
words: large file upload multipart resumable chunk part checksum resume 202 accepted progress job state visibility heartbeat long running
---
On [day 6](files.html) you sent a photo directly into the file storage, with a signed link. Now the file is a thousand times larger: a video of 5 GB. How long is it on its way?

::bars Uploading 5 GB
A phone in the city, 10 Mbit/s | 1 h 7 min | 67 | hot
A normal home line, 20 Mbit/s | 33 min | 33 |
A fibre line, 200 Mbit/s | 3 min | 3.3 | good
::

In half an hour something always happens: a tunnel, an empty battery, a laptop that is closed. If the upload then begins again at zero, a person with a bad line will **never** finish. So the most important rule of today: what has arrived, stays. This is called a **resumable upload**: it goes on where it stopped.

> ex: Moving house|You do not carry the whole flat at once. You pack boxes, give them numbers, and have a list. If it begins to rain, you stop. Later you look at the list and go on with box 24.

## Cut it, number it, send it
You know the way from day 6, the **multipart upload**. The phone cuts the file into **parts** (chunks) of 8 MB. 5 GB / 8 MB = 625 parts. Each one is a small upload of its own.

::seq From the first question to the finished file
Phone | App server | File storage
0>1: I want to send a video, 5 GB
1: notes: upload 77, 625 parts
1>0: signed links for parts 1 to 50
0+>2: part 1, part 2, part 3 ...
0x>2: part 4 || the line breaks
0+>2: part 4 || only this one again
0>1: the next links, please
wait 0: about half an hour
0>1: all 625 parts are there
1>2: put them together
2+>1: done
::

The app server hands out permissions and keeps the list. It never carries the bytes.

Send **several parts at the same time**. If one of them fails, the others go on, and the line is used better:

::lanes Four parts are always on their way
x: 0, 13 s, 26 s, 39 s
lane Way 1 :: 0-1 part 1:ok; 1-2 part 5:ok; 2-3 part 9:ok
lane Way 2 :: 0-1 part 2:ok; 1-1.6 part 6:hot; 1.6-2.6 part 6 again:ok
lane Way 3 :: 0-1 part 3:ok; 1-2 part 7:ok; 2-3 part 10:ok
lane Way 4 :: 0-1 part 4:ok; 1-2 part 8:ok; 2-3 part 11:ok
::

## The app was closed for an hour
Who still knows what has arrived? Not the phone, perhaps it was switched off. The storage knows, and our table knows whose upload it is.

::tables One row for each upload
[uploads] upload, person, file, parts, state
77, Anna, lamp.mp4, 625, uploading !warm
78, Ben, cat.mp4, 40, complete !ok
79, Cara, trip.mp4, 900, uploading since 8 days !hot
::

::seq Anna opens the app again
Phone | App server | File storage
0>1: upload 77, what do you have?
1>2: which parts of 77 are there?
2+>1: 1 to 412
1>0: go on with 413, here are new links
0+>2: 413, 414, 415 ...
::

And Cara in the last row? She will not come back. Half uploads nobody finishes cost money for ever. So a rule deletes them after seven days.

## Is it really the same file?
For each part the phone calculates a **check sum**, a short number from all bytes. The storage calculates it too.

::stack Two parts arrive
cols: | The phone says | The storage says | So
{good} **Part 7** | 3f9a2c | 3f9a2c | The same. Keep it
{hot} **Part 8** | b7710e | 91be04 | Damaged on the way. Send it again
::

## After the upload: work that takes minutes
Now the video must be checked and converted. That takes some minutes. Anna should not sit before a page that loads for ever. So the server answers at once with **202 Accepted** (day 3) and works behind the scenes. In the database the video has a **state**:

::flow The life of a video
Uploading:c@0,0 | Checking:w@1,0 | Converting:w@2,0 | Ready:ok@3,0
Broken, tell Anna:bad@1,1
Uploading > Checking
Checking > Converting
Converting +> Ready
Checking => Broken, tell Anna
Converting => Broken, tell Anna
::

The app of Anna simply asks from time to time. Remember day 3: polling is the right choice when some seconds more do not matter.

::seq The bar that grows
App | App server
0>1: how is video 77?
1>0: 120 of 600 pieces
wait 0: 3 seconds
0>1: how is video 77?
1>0: 480 of 600 pieces
wait 0: 3 seconds
0>1: how is video 77?
1+>0: ready, here is the link
::

## Long work in a queue
On day 7 a message became invisible for 30 seconds while a worker had it. But what if the work takes six minutes? Then the message comes back in the middle, and a second worker begins the same work. The cure: the worker says again and again "**I am still at it**", and each time the message stays hidden a bit longer.

::lanes A job of six minutes, hidden for two
x: 0, 1 min, 2 min, 3 min, 4 min, 5 min, 6 min
lane Worker :: 0-6 works on video 77:ok
lane Hidden until :: 0-1 2 min; 1-2 3 min; 2-3 4 min; 3-4 5 min; 4-5 6 min; 5-6 7 min
::

If the worker dies, the signs stop. Two minutes later somebody else gets the job. Still better is to have no long jobs at all, only thousands of short ones. That is the next lesson.

## The official words
| They say | It means |
| **Presigned URL** | The phone uploads straight to the storage |
| **Checksum** | A short number that shows whether something changed |
| **Worker, visibility timeout** | Who does the slow work, and how long a job is hidden |

!! I cut a large file into parts of some megabytes. After a break only the missing parts are sent.
!! The bytes go directly into the file storage. My servers give the permissions and keep the list.
!! For work that takes minutes I answer at once with a number, and the client asks for the state.

?? 5 GB, parts of 8 MB. How many parts?
625.
?? The app was closed for an hour. How does the phone know where to go on?
It asks. The storage has the list of the parts that have arrived.
?? What is the check sum of a part good for?
Both sides calculate it. If the numbers differ, the part was damaged and is sent again.
?? Why does the server not simply let the user wait until the video is converted?
It takes minutes. Everybody on the way has a time limit, and a restart would lose the work.
?? A worker needs six minutes, but the message is hidden for only two. What happens without a cure?
After two minutes a second worker gets the same job. So the first one must say again and again that it is still working.
