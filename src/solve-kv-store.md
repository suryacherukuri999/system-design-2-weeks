title: Solution: the key-value store
sum: The full answer in six steps: the ring, three copies in three buildings, two of three must answer, notes for the sleeping machine, and two versions of one cart.
words: key value store solution dynamo hinted handoff read repair merkle tree gossip version vector vector clock distributed cache design answer
---
## 1. Ask (3 minutes)
"Two commands, put and get. Values are small. It must always answer, and an old value is allowed for a moment. There are no transactions and no search. Is that right?"

::stack What we agreed on
cols: What it must do | How well
{plain} `put(key, value)` and `get(key)` | 100 TB altogether, values up to 10 KB
{plain} Quick | Under 10 ms, 1 million requests per second
{plain} Always there | Also when machines, or a whole building, are dead
::

"So I choose **open** before **correct**. If this were for bank accounts, I would choose the other way round."

## 2. Rough numbers (3 minutes)
::steps Space or requests: what decides?
Space | 100 TB × 3 copies = 300 TB, and 2 TB fit well on one machine | 150 machines
Requests | 1 million × 2 copies are asked = 2 million, one machine does 20,000 | 100 machines
I take the larger number | plus some reserve | about 200 machines
::

"With 200 machines, one of them is always broken. So failure is not an accident here. It is normal life."

## 3. API and data (2 minutes)
::note Two commands, and one small extra
put(key, value) || done, or an error
get(key) || the value, and its version
put(key, value, version) || "I changed this version": helps when two write at once
::

## 4. The drawing (7 minutes)
### Which machine?
"Not hash and divide, because then a new machine moves nearly everything. I take the ring. The first machine clockwise has the key, and the next two have the copies."

::ring cart:7 lives on B, the copies on C and D
nodes: A@0, B@72, C@144, D@216, E@288
keys: cart:7@36>B
copy: C, D
::

"In reality each machine stands on the ring about 100 times, so the work is even. And when I choose the next two, I skip machines in the same building."

::flow Three copies must not burn together
Program:c@0,1 | Any machine:hl@1,1
B, building 1:db@2,0 | C, building 2:db@2,1 | D, building 3:db@2,2
Program > Any machine: put or get
Any machine > B, building 1
Any machine > C, building 2
Any machine > D, building 3
::

"There is no boss. A program may ask **any** machine. Each machine knows the whole ring and passes the question on. So there is no single point of failure."

### How many must answer?
"Three copies, and I wait for two. When writing and when reading."

::seq W = 2: do not wait for the slowest
Program | Any machine | B | C | D
0>1: put cart:7
1>2: write
1>3: write
1x>4: write || D is asleep
2+>1: OK
3+>1: OK
1+>0: done, 2 of 3
::

::cells R = 2: at least one of the two has the new value
row Written: B new:ok, C new:ok, D old:hot
row Read: B:dim, C:cool, D:cool
note: 2 + 2 is more than 3, so the two groups meet at C
::

"2 + 2 is larger than 3, so a reader meets the newest value. And one of the three may be dead."

## 5. Go deep (10 minutes)
### D was away for ten minutes
"Another machine keeps a note for D and hands it over later." This is called **hinted handoff**.

::seq A note for the sleeping machine
Any machine | E | D
0x>2: cart:7 = "lamp, book" || D is dead
0>1: keep this for D
1: writes a note
2: is back
1>2: while you were away: cart:7
2+>1: thank you
::

### D was away for a week
"Then nobody has all the notes any more. B, C and D must compare what they have. A hundred million keys one by one would take hours. So each machine keeps a tree of check sums. A check sum is a short number made from the data: other data, other number."

::tree Compare the top. Go down only where it differs
[top: not equal]*
  [keys 1-4: equal]~
  [keys 5-8: not equal]*
    [5-6: equal]~
    [7-8: not equal]*
::

"Three looks, and the one difference is found." This is called a **Merkle tree**. And there is a third small helper: when a reader sees that one copy is old, it corrects it at once (**read repair**).

### Two people write at the same moment
"Anna puts a lamp into her cart with the phone. Ben, who shares the cart, puts in a book. The two halves of the system could not hear each other. Now there are two versions."

::stack Two answers
cols: Way | Result | Price
{plain} The later time wins | Simple, one value | The lamp is silently lost
{good} Keep both, each with a list of who changed it | The next reader gets both and puts them together | More work for the program
::

"For a cart I keep both. For a profile picture the later one may win." The list of who changed it how often is called a **version vector** (or vector clock). It shows if one version is newer, or if both are changes of the same old one.

### Who is alive?
"No boss, so nobody has the list. Each machine tells one or two others every second what it knows, and they tell others. After about ten seconds everybody knows it." This is called **gossip**.

::plot News spreads like a rumour, 200 machines
x: rounds of 1 second
y: machines that know it
xt: 0, 2, 4, 6, 8, 10
yt: 0, 50, 100, 150, 200
line [good]: 0 1, 1 2, 2 4, 3 8, 4 16, 5 32, 6 62, 7 112, 8 165, 9 192, 10 200
::

### Inside one machine
"Many writes, so an LSM tree, as we saw yesterday: first into the log and into memory, later as sorted files onto the disk."

::flow One machine: writing above, reading below
put:c@0,0 | Log on disk:st@1,0 | Memory:cache@2,0 | Sorted files:db@3,0
get:c@0,1 | Memory?:cache@1,1 | Bloom filter?:hl@2,1 | One file:ok@3,1
put > Log on disk
Log on disk > Memory
Memory > Sorted files
get > Memory?
Memory? > Bloom filter?
Bloom filter? > One file
::

## 6. Finish (2 minutes)
1. "The weak point is a hot key. The ring does not help there. I would put a small cache in front, and copy such a key to more machines."
2. "I watch: p99 of get and put, how full each machine is, and how many notes are waiting for dead machines."
3. "With several regions I would keep three copies in each region and send changes across later."

## Compare with your sheet
::stack Problem and answer: how many did you have?
cols: Problem | Our answer
{plain} Too much data for one machine | The ring (consistent hashing)
{plain} Machines die | 3 copies in 3 buildings
{plain} One is slow or dead | Quorum: 2 of 3 are enough
{plain} Away for ten minutes | A note (hinted handoff)
{plain} Away for a week | Compare check sums (Merkle tree)
{plain} Two versions | Version vector, or the later one wins
{plain} Who is alive? | Gossip
{plain} Quick writing | LSM tree
::

> note: The sister question: a cache on many machines|"Design Redis on many machines" is the same, only easier. The truth lies in the database, so a lost value is not bad. One copy is often enough, and no voting. If the memory is full, throw out what was **not used for the longest time**.

## The official words
| They say | It means |
| **Consistent hashing, virtual nodes** | A ring on which each machine stands many times |
| **Tunable consistency** | You choose how many copies must answer |

!! The ring says who has a key, three copies stand in three buildings, and two of three must answer.
!! A short failure is bridged by a note, a long one is repaired by comparing check sums.
!! There is no boss. Any machine can answer, and they tell each other who is alive.

?? Why not hash and divide?
With each new machine nearly all keys would move. On the ring it is only one part of 200.
?? One of the three copies is dead. Can I still write and read?
Yes. Two of three are enough for both.
?? Two copies are dead. And now?
With W = 2 a write must wait or fail. If it must go on, other machines take the write for a while and hand it over later.
?? What is a tree of check sums good for?
Two copies find their few differences without comparing all keys.
?? Why can two versions of one cart exist, and who puts them together?
Two people wrote while the machines could not hear each other. The next reader gets both, and the program merges them.
