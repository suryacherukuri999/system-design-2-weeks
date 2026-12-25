title: Bloom filter and two more small helpers
sum: "Have I seen this before?" "How often?" "How many different ones?" Three tricks that need a few kilobytes instead of hundreds of gigabytes, if a tiny mistake is allowed.
words: bloom filter count-min sketch hyperloglog probabilistic data structures approximate counting unique visitors memory
---
Exact answers need a lot of memory. But often "nearly" is good enough, and then it costs a thousandth. If you use one of these three in an interview, at the right place, it makes a very good impression. All three need the same tool: a **hash**, which turns any text into a number that looks random (day 5).

## 1. Bloom filter: "have I seen this before?"
It is a long row of zeros. To remember a word, calculate three places from it, with three different hashes. Put a 1 there.

::cells Remember "anna": places 1, 4 and 9
row Place: 0:gap, 1:gap, 2:gap, 3:gap, 4:gap, 5:gap, 6:gap, 7:gap, 8:gap, 9:gap, 10:gap, 11:gap
row Bits: 0:dim, 1:ok, 0:dim, 0:dim, 1:ok, 0:dim, 0:dim, 0:dim, 0:dim, 1:ok, 0:dim, 0:dim
::
::cells Then "ben": places 3, 4 and 7
row Place: 0:gap, 1:gap, 2:gap, 3:gap, 4:gap, 5:gap, 6:gap, 7:gap, 8:gap, 9:gap, 10:gap, 11:gap
row Bits: 0:dim, 1:ok, 0:dim, 1:cool, 1:ok, 0:dim, 0:dim, 1:cool, 0:dim, 1:ok, 0:dim, 0:dim
::

Now somebody asks for a word. Look at its three places:

::stack Two possible answers
cols: Word | Its places | Answer
{good} "cara" | 1, **5**, 9 | Place 5 is 0: **surely never seen**
{hot} "dev" | 1, 3, 7 | All are 1: **probably seen**, but here it is an accident
::

- "No" is **always** right.
- "Yes" is wrong now and then. If you spend 10 bits for each word, in about 1% of the cases.

> ex: The coat rack|You want to know if Anna is at home. Her hook is empty? Then she is surely not here. A coat hangs there? Probably hers. But it might be somebody else's coat on the same hook.

So you put it **in front of** something expensive:

::flow Most questions never reach the disk
Request:c@0,0 | Bloom filter:hl@1,0 | Disk or database:db@2,0
"Not there":ok@1,1
Request > Bloom filter
Bloom filter > Disk or database: maybe
Bloom filter +> "Not there": surely not
::

You have met it already. On day 4 it told an LSM database which files it need not open. It also helps against the attack of day 6, when somebody asks a million times for things that do not exist. And at the end of today it tells a robot which pages it knows already.

::bars Remember 1 billion web addresses
The list itself | 100 GB | 100 | hot
Bloom filter, 10 bits each | 1.25 GB | 1.25 | good
::

One warning: you cannot take a word **out** again. Its 1 may belong to another word as well.

## 2. Count-min sketch: "how often?"
How often was each of a billion search words used? Take a small table with three rows. Each row has its own hash. When "tea" is searched, add 1 in each row at its place.

::cells "tea" was searched: plus 1 at one place in each row
row Hash 1: 4, 9:ok, 2, 7, 0, 3
row Hash 2: 1, 5, 0, 12:hot, 6, 2
row Hash 3: 9:ok, 3, 8, 1, 4, 0
note: smallest of 9, 12 and 9 = 9
::

To ask "how often was tea searched?", look at the same three places and take the **smallest** number. Other words may have landed on the same place and made it larger, but never smaller. So the answer is never too low, only sometimes a bit too high.

## 3. HyperLogLog: "how many different ones?"
How many **different** people visited the page today? If 100 million came, the exact way must remember 100 million numbers.

> ex: Throwing coins|Somebody tells you: "I threw coins, and once I had 3 heads in a row right at the beginning." Then they tried about 8 times. "Once it was 20 heads." Then it was about a million times. From one rare event you can guess how often somebody has tried.

A hash turns each visitor into a random row of 0 and 1. The more zeros stand at the beginning, the rarer it is.

::cells The longest row of zeros at the beginning tells how many there were
row Anna: 1:ok, 0, 1, 1, 0
row Ben: 0:warm, 1, 1, 0, 1
row Cara: 0:warm, 0:warm, 0:warm, 1, 0
brace 0-2: 3 zeros: about 2 × 2 × 2 = 8 visitors
::

One such guess is rough. So it makes 16,384 of them and takes a kind of average. Then the mistake is only about 1%.

::bars Memory to count 100 million different visitors
Exact list | 800 MB | 800 | hot
HyperLogLog | 0.012 MB (12 KB) | 0.4 | good
::

And two of them can be put together: Monday and Tuesday give "both days", and nobody is counted twice. Redis has it built in.

## And a fourth: the ten best
You want the ten largest of a billion numbers. Do not sort them all. Keep only ten, and always look at the **smallest of your ten**:

::steps For each new number
Look at the smallest of my ten | say "bread" with 80
New word has 75? | Forget it
New word has 95? | Throw "bread" out, put it in
::

This is called a **heap** of size ten. You need it in the next lesson.

::stack All on one page
cols: Question | Helper | Mistake
{good} Seen before? | Bloom filter | "Yes" can be wrong, "no" never
{tcp} How many different ones? | HyperLogLog | About 1% off
{eth} How often? | Count-min sketch | Sometimes a bit too high
{app} The 10 most frequent? | Heap of 10 | None, if the counts are right
::

> tip: Always add this sentence|"This is an estimate, about 1% off. Is that good enough here?" For likes and trends: yes. For money: no.

## The official words
| They say | It means |
| **False positive** | Wrongly yes |
| **HyperLogLog (cardinality)** | About how many different ones |
| **Probabilistic data structure** | Small and quick, but only nearly right |

!! A Bloom filter says "surely not" or "maybe". I put it in front of the expensive place.
!! For counting different visitors I take HyperLogLog: 12 KB, and about 1% mistake.
!! These are estimates. For money I count exactly.

?? Can a Bloom filter say "not there" although it is there?
No. "Not there" is always right. Only "there" can be wrong.
?? Why can you not delete a word from it?
Its 1 may also belong to another word. That word would be lost too.
?? Why do you take the smallest number in a count-min sketch?
Other words can only make a place larger. The smallest one was disturbed the least.
?? A page had 100 million visitors. Why not simply count the visits?
Many people come several times. The question was how many **different** people came.
?? How do you find the ten largest of a billion numbers without sorting?
Keep ten, compare each new number with the smallest of them, and replace it if the new one is larger.
