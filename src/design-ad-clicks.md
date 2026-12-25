title: Design an ad click counter together
sum: The sister question of the top ten, with one difference: every click is money. So each one must count exactly once, although phones repeat, trains go into tunnels, and machines die.
words: ad click aggregation counting clicks checkpoint late events lambda fraud billing design
---
> note: The question|"A shop pays 50 cents for each click on its advertisement. Design the system that counts the clicks. The shop wants to see live numbers, and at the end of the month a bill."

If a click is counted twice, the shop pays too much. If one is forgotten, the website that showed the ad gets too little. So "nearly" is not enough here.

## 1. Ask
> tip: Stop|Two kinds of numbers are hidden in this question. Which one must be quick, and which one must be exact?

::stack Agree on this
cols: What it does | How well
{tcp} Live numbers for the shop | One or two minutes old, and may be a little wrong
{hot} The bill | Exact, but it has time until the next day
{plain} Clicks that arrive late | Still counted, up to 24 hours later
{plain} 5 billion clicks a day | Each one exactly once
::

The first two lines make the whole design easier: **quick** and **exact** need not be the same number.

## 2. Rough numbers
::steps Many tiny events, small results
Clicks | 5 billion a day / 100,000 | 50,000 per second
At the peak | three times as much | 150,000 per second
Keep every click | 5 billion × 200 bytes | 1 TB per day
::

## 3. The click
> tip: Stop|Anna presses the ad, and the shop opens. When exactly do you write the click down?

The link in the ad does not lead to the shop. It leads to **us** first. We write it down, and then send Anna on:

::seq The note is safe before the visitor leaves
Phone of Anna | Our server | Kafka | Shop
0>1: click, number 7f3a
1>2: write down 7f3a
2+>1: written
1+>0: go on to the shop (302)
0>3: open the page
::

She loses a few milliseconds, and no click gets lost.

## 4. The drawing
> tip: Stop|One way for the quick number, one way for the exact number. Where do they part?

::flow Quick numbers on top, exact ones below
Phones:c@0,0 | Our servers:s@1,0 | Kafka:q@2,0
Counting, Flink:hl@3,0 | Sums per minute:db@3,1
File storage:st@2,1 | Night job:w@2,2 | Bill:ok@3,2
Phones > Our servers
Our servers > Kafka
Kafka > Counting, Flink
Counting, Flink > Sums per minute
Kafka > File storage: every click
File storage > Night job
Night job > Bill
Sums per minute ~> Night job: compare
::

::tables Millions of clicks become a few rows
[sums] minute, ad, country, clicks
10:00, 7, Italy, 1204
10:00, 7, France, 311
10:00, 9, Italy, 58
10:01, 7, Italy, 1187
::

## 5. Go deep: three ways to count wrong
### Mistake 1: the same click comes twice
The phone gets no answer and sends the click again. So each click needs a number that is **the same both times**. Who makes this number?

::flow The number is made when the ad is shown, not when it is clicked
Ad server:s@0,0 | Phone:c@1,0 | Our server:s@2,0
Seen numbers:cache@2,1
Ad server > Phone: ad + number 7f3a
Phone > Our server: click 7f3a
Phone => Our server: click 7f3a (again)
Our server > Seen numbers: is 7f3a new?
::

The number is made when the ad is **shown**, and it is signed. So nobody can invent numbers and send a million false clicks. The question "is it new?" and the note "now I know it" must be one step. Redis has a command for that: `SET click:7f3a 1 NX EX 86400`. In words: write it only if it is not there yet, and forget it after 24 hours. Throwing doubles away like this is called **deduplication**.

### Mistake 2: a click comes late
Anna presses at 10:00:50. Then her train goes into a tunnel. The click arrives at 10:02:10. It belongs to the minute in which she **pressed** (day 7). So the counter waits a little before it closes a box:

::lanes Two clicks that belong to 10:00
x: 10:00, 10:01, 10:02, 10:03, later
lane Clicked :: 0.05-0.45 Ben:ok; 0.5-0.95 Anna:hot
lane Arrived :: 0.1-0.5 Ben:ok; 2.15-2.6 Anna:hot
lane Counter :: 0-1 minute 10:00; 1-3 wait for late ones:warm; 3-4 write it down:ok
::

What comes even later raises the number afterwards, up to 24 hours. And the night job finds the rest.

### Mistake 3: the counter crashes
It dies at 10:05 and starts again. Has it counted click 5,000 already or not? The cure: every minute it saves **the sums and its position in Kafka together**. After the crash it goes back to this point.

::cells Position and sums are saved together
row Notes: ..., 4998, 4999, 5000, 5001, 5002, ...
ptr 3: saved, ad 7 has 1,204
note: After the crash it goes back to 5000 and counts on from 1,204. Nothing is lost, nothing is double
::

One hole is left: the sum of 10:05 was written to the table, and then came the crash. So it is written a second time. This does no harm if you write it in the right way:

::stack Say the result, not the change
cols: What we write | Once | Twice
{hot} "add 1,204 to ad 7, 10:05" | 1,204 | 2,408, wrong
{good} "ad 7, 10:05 **is** 1,204" | 1,204 | 1,204, still right
::

It is the first trick from day 3: say what the result shall be, not what to change.

### Every night: count again
All clicks also lie in the file storage. At night a slow and careful job counts them once more, throws out robots, and compares.

::flow Two ways to the same number, and a judge
File storage:st@0,0 | Night job:w@1,0 | Compare:hl@2,0
Sums per minute:db@1,1 | Bill:ok@3,0
File storage > Night job
Night job > Compare: 48,233
Sums per minute > Compare: 48,210
Compare +> Bill: 48,233
::

The difference is 0.05%. Fine. If it were more than 1%, stop the bills and wake somebody up. It is the same idea as the nightly comparison in the payment system.

### False clicks
::stack Signs of a false click
cols: What we see | Why it is strange
{plain} 100 clicks a minute from one address | Nobody does that by hand
{plain} A click 50 ms after the ad appeared | No finger is so quick
{plain} Hundreds of "different people" on one phone | Probably a click farm
::

Do not throw them away. **Mark** them and do not bill them. Then the shop can see what was taken out.

### When something breaks
::stack Four bad days
cols: What happens | What we do
{plain} One of our servers dies | The load balancer takes another one. Anna still reaches the shop
{plain} Kafka does not answer | The server keeps the clicks on its own disk and sends them later
{plain} The memory with the seen numbers is gone | Its copy takes over. Doubles that slip through are found at night
{plain} There was a mistake in the counting program | Repair it, and count the raw clicks of these days again
::

## 6. Finish
Three sentences: "The weakest point is the memory with the numbers already seen, so it has a copy, and the night job is the net below it. I watch the difference between the live number and the number of the night. With more time I would talk about better ways to find false clicks."

## The official words
| They say | It means |
| **Stream aggregation** | Adding up while the clicks come |
| **Watermark, late events** | "Nothing older will come", and those that come anyway |
| **Checkpoint** | The copy from which it goes on after a crash |
| **Reconciliation** | Counted again at night from the raw clicks |
| **Click fraud** | Clicks by machines or rivals |

!! Every click is kept unchanged in cheap storage. So any number can be calculated again.
!! The stream makes the live number, the night job makes the bill.
!! Each click has a signed number from the moment the ad is shown, and I write "is 1,204", not "add 1,204".

?? Why does the link lead to our server first?
Then the click is safely written down before Anna is gone.
?? Why is the number made when the ad is shown, and not when it is pressed?
A repeated click then carries the same number. And because it is signed, nobody can invent one.
?? A click was made at 10:00:50 and arrives at 10:02:10. Which minute?
10:00. The time of the click counts, not the time of arrival.
?? The counter writes the sum of a minute, dies, and writes it again. Why is this not a problem?
It writes "is 1,204" and not "add 1,204". The second time changes nothing.
?? You have live numbers already. Why count again at night?
To find lost, late and double clicks, and mistakes in the program. The bill must be exact.
