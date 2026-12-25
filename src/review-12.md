title: Day 12 out loud
sum: Twenty minutes without reading: the word list of a search engine, ready answers for each letter, three small helpers, and two ways of counting.
words: review day 12 self test recall quiz speaking practice official words vocabulary
speak: 10
---
Today had one large theme: too much data to look at it when somebody asks. So you prepare: a list of words, ten ready suggestions, a sum per minute. Say it out loud now.

## The day in one line
::flow Two sentences for each box
Word to texts:hl@0,0 | Ready suggestions:cache@1,0 | Bloom filter:s@2,0
One queue per website:q@0,1 | Clicks, exactly once:ok@1,1 | Top ten, nearly:w@2,1
Word to texts > Ready suggestions
Ready suggestions > Bloom filter
Bloom filter > Top ten, nearly
Top ten, nearly > Clicks, exactly once
Clicks, exactly once > One queue per website
::

## Say it out loud (9 minutes)
::stack Five small talks
cols: Explain this | Time | These words must be in it
{tcp} How a search engine finds "red lamp" | 2 min | word to texts, factory, both lists, best first
{good} Suggestions within 100 ms | 2 min | beginning, ten best, beforehand, hour, 100 ms
{ip} The Bloom filter | 1 min | three places, surely not, maybe, 10 bits
{eth} The top ten of the last hour | 2 min | same worker, ten best, merge, boxes
{hot} Clicks that cost money | 2 min | signed number, late, position and sums, night
::

## Nearly, or exactly?
::stack Which helper, or none?
cols: The task | Your answer?
{plain} How many different people read this article? | ?
{plain} How much does this shop have to pay? | ?
{plain} Did my robot see this address already? | ?
{plain} Which words are searched most today? | ?
{plain} On which place is Anna in a game with 5 million players? | ?
::

## Quick sums
::stack Without a calculator
cols: The question | Your answer?
{plain} 2 billion searches a day, 5 letters each. Questions per second, on average? | ?
{plain} A Bloom filter for 1 billion addresses, 10 bits each. How large? | ?
{plain} 500 million pages a month. How many per second? | ?
{plain} The last 7 days in boxes of an hour. How many numbers to add? | ?
::

## The words they use
Interviewers use the official names. Cover the simple words with your hand, and explain each name yourself.

::stack The words of day 12
cols: They say | In simple words
{plain} **Inverted index** | From the word to the texts that contain it
{plain} **Tokenizing, stemming** | Cutting into words, and "lamps" becomes "lamp"
{plain} **Relevance, ranking** | How well a text fits, and which one comes first
{plain} **Fuzzy search** | Finds "lamp" although you typed "lapm"
{plain} **Autocomplete, typeahead, trie** | Suggestions while you type, and the tree of letters behind them
{plain} **Bloom filter** | "Surely never seen" or "probably seen", with very little memory
{plain} **Top K, aggregation** | The K largest, and one number out of many events
{plain} **Sliding window** | "The last hour", again in every minute
{plain} **URL frontier, politeness** | The addresses that wait, and a pause for each website
::

## If something was missing
::stack Read only this again
cols: You got stuck at | Read again
{plain} Inverted index, best first, copy | [Search](search-index.html)
{plain} Ten best beforehand, debounce | [Autocomplete](design-autocomplete.html)
{plain} Three places, zeros, smallest number | [Bloom filter and two more](small-helpers.html)
{plain} Same worker, hot video, boxes | [The top ten (top K)](design-top-k.html)
{plain} Late, double, crash | [Ad clicks](design-ad-clicks.html)
{plain} Polite, one form, traps | [The crawler](solve-crawler.html)
::

**Nearly or exactly:** Different readers: HyperLogLog. The bill: count exactly, no helper. Seen before: Bloom filter. Most searched words: count-min sketch and a heap. The place of Anna: a sorted set in Redis, and that is exact.

**The sums:** 100,000 per second. 1.25 GB. About 200 per second. 168.

!! I prepare the answer before somebody asks: a word list, ten ready suggestions, a sum per minute.
!! For trends an estimate is enough. For money I count again at night.
!! Everything about one thing goes to one worker: one video, one website.

?? What is an inverted index?
For each word the list of texts in which it stands.
?? Where is the truth: in Elasticsearch or in the database?
In the database. The search is a copy, about a second behind.
?? What does the browser do before it asks for suggestions?
It waits until the fingers rest for about 100 ms.
?? Which answer of a Bloom filter is always right?
"Surely not."
?? Why did nobody mention the best video in our example?
Its views were spread over three workers, and it was second at each of them.
?? The counter writes the same minute twice after a crash. When is that harmless?
If it writes "is 1,204" and not "add 1,204".
?? Why does each website get its own queue?
So that only one worker visits it at a time, with a pause.
?? From day 11: in which order do you hold, reserve, sell and take?
Hold the seat, reserve the money, mark as sold, take the money.
?? From day 7: what does the key of a message decide in Kafka?
The partition. All messages with the same key stay in order and go to the same worker.
