title: Batch and stream
sum: All events of yesterday in one go, or each event as it comes? Two ways of working through huge amounts of data, and how late events are counted.
words: batch processing stream processing mapreduce map shuffle reduce spark flink window tumbling watermark late events data lake archive
---
A video app gets 10 billion "video was watched" events a day. Somebody wants to know: how much must we pay each author this month? Somebody else wants to know: which video is popular **right now**? Two questions, and two different ways of working.

::stack Two ways of working
cols: | Batch | Stream
{plain} Like | Washing up once in the evening | Washing each plate at once
{plain} Input | A finished heap, for example a whole day | Never ends
{plain} Result after | Hours or minutes | Seconds
{plain} Machines | Work hard for an hour, then they are free | Must be on day and night
{plain} If you made a mistake | Simply run it again | Harder: you must read the events again
{good} Good for | Reports, monthly bills, learning from old data | Fraud, trends, live numbers
::

## Batch: the nightly job
::steps The nightly job
It is 1 AM, a planner starts the job | input: all events of yesterday, a fixed heap | start
Many machines each read a part | nobody waits for them, so they may use everything | work
The result goes to a **new** place | readers still see the old numbers | safe
Everything is fine? Switch to the new numbers | something is wrong? Run it again | done
::

One machine would need days for it. So many machines work side by side. The old recipe for this is called **MapReduce**, and it is easier than it sounds. How often was each thing sold?

::flow Three workers count, two workers add up
Book 1:st@0,0 | milk 2, eggs 1:cache@1,0 | milk 3, eggs 1:ok@2,0
Book 2:st@0,1 | milk 1, tea 4:cache@1,1 | tea 6, bread 5:ok@2,2
Book 3:st@0,2 | tea 2, bread 5:cache@1,2
Book 1 > milk 2, eggs 1
Book 2 > milk 1, tea 4
Book 3 > tea 2, bread 5
milk 2, eggs 1 > milk 3, eggs 1
milk 1, tea 4 > milk 3, eggs 1
milk 1, tea 4 > tea 6, bread 5
tea 2, bread 5 > tea 6, bread 5
::

The first round (map) works only on its own part. Then the same words travel to the same machine. The second round (reduce) adds up. Today a program like **Spark** does all this for you.

## Stream: each event as it comes
::flow Clicks become live numbers
App servers:s@0,0 | Kafka:q@1,0 | Counting workers:w@2,0 | Live numbers:db@3,0
File storage:st@1,1
App servers > Kafka
Kafka > Counting workers
Counting workers > Live numbers
Kafka > File storage
::

The endless stream is cut into **windows**, for example one box for each minute. When the minute is over, the number of this box is written down.

::lanes Every minute has its own box
x: 12:00, 12:01, 12:02, 12:03, 12:04
lane Windows :: 0-1 window 1:cool; 1-2 window 2:ok; 2-3 window 3:warm; 3-4 window 4:cool
::

### Late events
Anna watches a video in the train, in a tunnel. The event arrives two minutes later. In which box does it belong? Into the minute when it **happened** (the **event time**), not when it arrived. So the program waits a little before it closes a box:

::lanes We wait a little before we close a box
x: 12:00, 12:01, 12:02, 12:03, 12:04
lane Box 12:00 :: 0-1 collects:ok; 1-2.2 waits for late ones:warm
lane Anna's event :: 0.3-0.85 happened:cool; 1.6-2.1 arrives:hot
mark 2.2: close
::

How does the program know when to close? It keeps a mark that says "I do not expect anything older than this any more". This mark is the **watermark**. What comes even later is thrown away, or corrected at night by the batch job. A well-known tool for such work is **Flink**.

## Both together
Large systems often do both: the stream gives a quick number now, and the batch job gives the exact number the next morning. "About 1.2 million views" is enough for the page. For the money it must be exact.

::flow Which one do I need?
Must somebody react within seconds?:hl@0,0 | Can each event be handled alone?:s@1,0 | Simple workers:ok@2,0
Nightly batch:ok@0,1 | Stream engine:ok@1,1
Must somebody react within seconds? > Can each event be handled alone?: yes
Can each event be handled alone? > Simple workers: yes
Must somebody react within seconds? > Nightly batch: no
Can each event be handled alone? > Stream engine: no
::

## The official words
| They say | It means |
| **Batch, stream processing** | A big heap at once, or each thing as it comes |
| **Map, shuffle, reduce** | Take apart, sort by word, add up |
| **Event time, processing time** | When it happened, and when it was seen |
| **Tumbling, sliding window** | One after the other, or overlapping |
| **Data lake, data warehouse** | All raw files, or clean tables for questions |

!! Batch works on a finished heap and is exact. Stream works on each event and is quick.
!! I keep all raw events in cheap file storage. So I can always calculate again.
!! In a stream I count by the time when something happened, and I wait a little for late events.

?? Monthly bills: batch or stream?
Batch. It must be exact, and nobody needs it within seconds.
?? What does the second round of MapReduce do?
It adds up. All parts of the same word have come to the same machine.
?? What is a window?
A box of time, such as one minute. The endless stream is cut into such boxes to count.
?? An event happened at 12:00 and arrives at 12:02. Where does it belong?
Into the box of 12:00. That is why the program waits a little before it closes a box.
?? Why do you keep the raw events in the file storage?
If the program had a mistake, you repair it and calculate everything again.
