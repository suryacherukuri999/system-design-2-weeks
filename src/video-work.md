title: One video becomes 3,000 small files
sum: Why one large file is not enough, how a film gets so small, and how a hundred machines convert an hour of video in one minute.
words: video transcoding encoding bitrate resolution ladder codec h264 av1 keyframe segment parallel workers dag pipeline 1080p 480p
---
Anna has sent one large file. Now a million people want to see it: on a television, on a laptop, on an old phone in the train. Can they not all load the same file?

::stack One large file: four problems
cols: What happens | Why it is bad
{hot} There is only one quality | It stops all the time on the phone, or it looks poor on the television
{hot} The line gets worse | A file cannot become smaller on the way
{hot} Ben stops after 3 minutes | The rest was loaded for nothing
{hot} Ben jumps to minute 35 | Everything before it would have to come first
::

Two ideas solve all four: **several sizes**, and **small pieces**.

> ex: A buffet, not a parcel|You do not get the whole dinner in one box. You take a small plate, eat, and take the next one. Each time you decide again how much you want.

## Idea 1: several sizes
After the upload the video is converted several times. The official word is **transcoding**. The names tell the **resolution**, that is how many rows of points a picture has: 1080p has 1,080 rows. More rows mean a sharper picture, and more bytes.

::bars What must come through the line, and how large is one hour?
1080p, television | 6 Mbit/s, 2.7 GB | 6 |
720p, laptop | 3 Mbit/s, 1.4 GB | 3 |
480p, phone | 1.5 Mbit/s, 0.7 GB | 1.5 |
360p, weak line | 0.7 Mbit/s, 0.3 GB | 0.7 | good
240p, very weak | 0.3 Mbit/s, 0.1 GB | 0.3 | good
::

How many bits one second of the film needs is called its **bitrate**. All sizes together: about **5 GB** for one hour. Remember this number, you need it for the sums.

### How can a film be so small?
A film has about 25 pictures per second, and the next picture looks nearly like the last one. So a whole picture is stored only now and then. In between stands only **what has changed**.

::cells Nine pictures of a film
row Stored: whole:hot, change, change, change, change, change, change, change, whole:hot
row Size in KB: 90:hot, 6, 5, 7, 6, 6, 5, 6, 90:hot
note: The whole ones are called keyframes. A player can only begin at a keyframe
::

The method of squeezing is called a **codec**. H.264 runs on nearly every device. AV1 makes smaller files, but needs much more computing. More you do not have to know about it.

## Idea 2: small pieces
Each size is cut into pieces of 6 seconds (**segments**), and each piece begins with a whole picture. Now nobody has to work on the long film. Everybody works on a small piece.

::flow Cut, convert side by side, write the list
Raw video:st@0,1 | Cutter:hl@1,1
Worker, piece 1:w@2,0 | Worker, piece 2:w@2,1 | Worker, piece 600:w@2,2
Finished pieces:st@3,1
Raw video > Cutter
Cutter > Worker, piece 1
Cutter > Worker, piece 2
Cutter > Worker, piece 600
Worker, piece 1 > Finished pieces
Worker, piece 2 > Finished pieces
Worker, piece 600 > Finished pieces
::

See what this does to the time. Let us say a machine needs 2 seconds to make one piece in one size:

::steps One hour of video
Pieces | 3,600 seconds / 6 seconds | 600
Small files | 600 pieces × 5 sizes | 3,000
On one machine | 3,000 × 2 seconds | 1 h 40 min
On 100 machines at the same time | 6,000 seconds / 100 | 1 minute
::

And if a machine dies, only 2 seconds of work are lost. The piece goes back into the queue.

> note: How many machines does YouTube need?|About 500 hours of video arrive in every minute, that is 30,000 hours in each hour. With 1 h 40 min for each of them we need 50,000 machines, day and night. This is why YouTube has built its own chips for this one job.

## Not everything must wait for the last piece
::lanes Anna's video can be seen after one minute
x: 0, 1 min, 2 min, 3 min, 4 min, 5 min
lane 480p :: 0-1 convert:warm; 1-5 people can watch:ok
lane 720p, 1080p :: 0.5-2.5 convert:warm; 2.5-5 sharper now:ok
lane Subtitles :: 0.5-3.5 write:cool; 3.5-5 there:ok
::

First the small size, then the large ones. For the user "ready" means: I can watch it.

## The whole work plan
::flow Some steps wait for others, some run side by side
Uploaded:c@0,1 | Check:w@1,1
Convert pieces:w@2,0 | Sound:w@2,1 | Preview pictures:w@2,2
Write the list:hl@3,1
Uploaded > Check
Check > Convert pieces: allowed
Check > Sound
Check > Preview pictures
Convert pieces > Write the list
Sound > Write the list
Preview pictures > Write the list
::

"Check" means: is it really a video, and is it allowed? When all three are ready, the **list** is written, and the state becomes "ready". You will see in the next lesson what the list is for.

### When are all pieces finished?
The first idea is a counter. But you know from day 7 that a job can run twice, and then it counts twice.

::cells Do not count, tick off
row Counter: 598, 599, 600:hot
row Ticks: 1:ok, 2:ok, 2:dim, 3:ok, ..., 600:ok
note: The counter says 600, although one piece is missing. Ticking number 2 twice changes nothing
::

And if the piece itself is made twice? Give the file a fixed name, such as `v77/480p/12`. The second one is simply written over the first one.

## Spend money where people watch
::stack Not every video gets the same
cols: The video | Sizes | Where
{good} Millions watch it | All, also 4K, in several codecs | In the CDN all over the world
{plain} Normal | All five | File storage, a short time in the CDN
{ip} Hardly anybody watches it | Two or three. More, if it becomes popular | The cheap, slow storage
::

## The official words
| They say | It means |
| **Bitrate ladder** | The list of qualities |
| **Codec (H.264, HEVC, AV1)** | How the picture is packed |
| **DAG** | The plan of steps without a circle |

!! I cut the video into pieces of 6 seconds and make each piece in several sizes, side by side on many workers.
!! After a crash only one small piece is done again. Its file has a fixed name, so doing it twice is no harm.
!! The small size is ready first, so that people can watch after a minute.

?? Why are there several sizes of each video?
Screens and lines are different. A phone in the train cannot use what a television needs.
?? What is a keyframe?
A whole picture. In between only the changes are stored. A player can only begin at a keyframe.
?? One hour, pieces of 6 seconds, 5 sizes. How many files?
3,000.
?? Why is a counter dangerous for "all pieces are ready"?
A piece that is done twice is counted twice. It is better to tick off each piece by its number.
?? How much space does one hour need in all five sizes?
About 5 GB.
