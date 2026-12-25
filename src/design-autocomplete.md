title: Design autocomplete together
sum: You type "sys", and ten good suggestions appear before the next letter. A very popular interview question, step by step, with a stop before each decision.
words: autocomplete typeahead search suggestions trie prefix debounce trending design google search box
---
> note: The question|"Design the suggestions of a search box. While somebody types, the ten best searches that begin with these letters appear."

This is called **autocomplete** or **typeahead**. You see it at every search box.

## 1. Ask
> tip: Stop|How quick must it be? How fresh? What must never appear?

::stack Agree on this
cols: What it does | How well
{plain} 10 suggestions after each letter | Under 100 ms. Otherwise the person has already typed on
{plain} The most frequent searches first | A new trend appears within some minutes
{plain} No insults, nothing private | 5 billion searches a day
::

## 2. Rough numbers
> tip: Stop|How many questions come per second? It is more than one for each search. How large are all the texts?

::steps More questions than searches
Searches | 5 billion a day / 100,000 | 50,000 per second
Letters | about 6 questions for each search | 300,000 per second
At the peak | three times as much | 900,000 per second
All searches that matter | 100 million × 30 bytes | 3 GB
::

A huge number of questions, but only **3 GB** of text. This fits into the memory of one machine. Good news.

## 3. API and data
> tip: Stop|`WHERE text LIKE 'sys%' ORDER BY count DESC LIMIT 10` works, and it can even use an index. Why is it still too slow?

Because for the letter "s" the database would have to sort some ten million rows, for one single letter of one person. So we do not calculate when somebody asks. **We calculate before.**

The searches form a tree. Each step down is one more letter. Such a tree is called a **trie**.

::tree All searches that begin with s
[s]*
  [sy]*
    [sys]*
      [system design]
      [system]
    [syrup]
  [sh]
    [shoes]
    [shop near me]
::

To find the ten best under "s", you would still have to walk through everything below it. So here comes the trick of the whole question: **write the ten best at each place beforehand.**

::tables Each place already knows its answer
[prefix] typed, ten_best (ready)
s, shoes / system design / shop near me ... !ok
sy, system design / syrup / system ... !ok
sys, system design / system ... !ok
::

Now an answer is only one look. And you do not even need a tree for that: a list with the key "sys" and ten texts behind it does the same. Is it too large?

::stack Why it is still not too large
cols: Trick | Effect
{good} Only up to 20 letters | Nobody needs suggestions for longer ones
{tcp} Only searches with more than 10 per week | Most of the different texts disappear, because they were typed only once
{eth} Store numbers of texts, not the texts | 4 bytes instead of 30
::

The sum: about 500 million different beginnings × 10 numbers × 4 bytes = **20 GB**. Together with the texts it still fits into the memory of one machine.

::note One call
GET /suggest?q=sys || the ten best, from memory
::

## 4. The drawing
> tip: Stop|Two halves: answering, and learning. Draw them so that one never disturbs the other.

::flow Answering is quick, learning is slow
Browser:c@0,0 | CDN:cache@1,0 | Suggest servers:hl@2,0 | Ready lists:cache@3,0
All searches:s@0,1 | Kafka:q@1,1 | Counting, Spark:w@2,1 | New lists:st@3,1
Browser > CDN
CDN > Suggest servers
Suggest servers > Ready lists
All searches > Kafka
Kafka > Counting, Spark
Counting, Spark > New lists
New lists > Ready lists: every hour
::

If the counting stands still, the suggestions are only a little old. Nobody notices.

## 5. Go deep
### Learning, every hour
::steps What the job does
Count | How often was each text searched?
Weigh | This week counts more than last year
Throw out | Insults, names of private people, forbidden things | very important
For each beginning | "s", "sy", "sys" and so on: write down the ten best
Change over | Build the new lists beside the old ones, then switch
::

### The earthquake
Something happens, and in five minutes everybody searches for it. The hourly job does not know it yet. So a small stream (day 7) also counts the last 15 minutes and mixes what grows quickly into the answers.

::plot The hourly job alone would be too late
x: minutes after the event
y: searches for "earthquake"
xt: 0, 15, 30, 45, 60, 75
yt: 0, 50000, 100000
line [hot]: 0 200, 5 20000, 10 70000, 15 95000, 30 100000, 45 97000, 60 95000, 75 92000
mark 5 20000 r: the stream sees it here
mark 60 95000 b: the hourly list only here
::

### Ask less often
> tip: Stop|900,000 questions per second. Which ones need not come to you at all?

::seq What the browser does
You | Browser | Server
0>1: s
1: waits 100 ms
0>1: y
0>1: s || you type quickly
1: 100 ms of silence
1>2: sys? || one question instead of three
2+>1: 10 suggestions
1: keeps them
0>1: t
1+: filters the old list first
::

- **Wait a moment.** The browser asks only when the fingers rest for 100 ms. This is called **debounce**.
- **CDN.** "s" and "sy" are the same for millions of people. The CDN keeps these answers for some minutes. It answers perhaps 80% of all questions, so 180,000 per second are left. With 5,000 for each server that makes about 40 servers.
- **An old answer** that comes after a newer one is thrown away. Otherwise the list jumps back.

### And if it becomes too large?
Many languages, 300 GB. Then cut it into shards. By the first letter? Look at this:

::bars Not all letters are equally popular
s | 11% | 11 | hot
c | 9% | 9
p | 8% | 8
q | 0.5% | 0.5 | good
x | 0.1% | 0.1 | good
::

So "s" gets several machines, and "q, x, y, z" together get one. Or you cut by a hash of the typed letters, then it is even by itself.

### When something breaks
::stack Four bad days
cols: What happens | What we do
{plain} The suggestion servers are down | Show nothing. The search itself still works
{plain} The new lists are bad | Switch back to the last ones
{plain} An ugly word appears | A block list that is checked at every answer works at once
{plain} The counting job is dead | The lists get older. An alarm after two hours
::

## 6. Finish
Three sentences: "The weakest point is the quality of the lists, so I would test new lists on a few people first. I watch the time per answer and how often somebody presses on a suggestion. With more time I would add the language, the place and the last searches of the person."

## The official words
| They say | It means |
| **Trie (prefix tree)** | A tree of letters |
| **Top k** | The best few for each beginning |

!! I calculate the ten best for each beginning beforehand. Then an answer is one look into memory.
!! Learning runs every hour beside it, and a small stream adds sudden trends.
!! The browser waits 100 ms, and the CDN answers the short beginnings.

?? Why is LIKE 's%' with sorting too slow?
Millions of searches begin with s, and all of them would have to be sorted, for one letter of one person.
?? What is stored for "sys"?
The ready list of the ten best searches that begin with these letters.
?? How do you calculate the 900,000 per second?
5 billion a day are 50,000 per second, times 6 letters, times 3 at the peak.
?? How does an earthquake get into the suggestions within minutes?
A stream counts the last 15 minutes and mixes what grows quickly into the ready lists.
?? The answer for "sy" arrives after the answer for "sys". What does the browser do?
It throws the older one away.
