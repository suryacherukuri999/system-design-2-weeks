title: Solution: a web crawler
sum: 400 pages per second in a circle: one queue for each website, a small filter for "seen before", and nothing lost when a machine dies. The full answer in six steps.
words: web crawler solution url frontier politeness robots.txt simhash url normalization trap recrawl design answer
---
## 1. Ask (4 minutes)
"A robot starts with some pages, follows all links, and keeps the texts. One billion pages a month. It comes back to look for changes. It is polite: no website may suffer from us. Missing a page is fine, visiting one twice is not terrible. Logins and films I leave out. Is that right?"

::stack What we agreed on
cols: What it must do | How well
{plain} Load pages and follow links | 1 billion pages a month
{hot} Be polite | One request at a time for each website, with a pause
{plain} Find changes | News often, old pages rarely
{good} A crash | Loses nothing
::

## 2. Rough numbers (3 minutes)
::steps Four sums
Pages | 1 billion / 30 days / 86,400 s | about 400 per second
Lines open at the same time | 400 × 1 second for each page, and some reserve | 1,000
Space | 1 billion × 100 KB | 100 TB per month
Links | 1 billion × 50 | 50 billion, most of them known
::

"400 per second is not much. A page takes a second, and most of it is waiting. Ten machines with some hundred open lines each can do that. So speed is not my problem. My problems are: being polite, and knowing what I have seen."

## 3. API and data (4 minutes)
"There is no API for users. It is a circle of workers. So I show the data."

::tables What I must remember
[pages] address, website, last visit, next visit, content hash
shop.com/lamp, shop.com, 1 May, 1 June, 9c41 !ok
news.com/today, news.com, 1 May 9:00, 1 May 9:10, 7b02 !warm
[websites] name, rules, pause, pages so far
shop.com, not /basket, 2 seconds, 1840
news.com, all allowed, 1 second, 96201
::

"The texts lie in the file storage. The two tables are cut by website, because everything about one website belongs together."

## 4. The drawing (8 minutes)
::flow The circle, with a queue for each website
Addresses:q@0,0 | Queue per website:hl@1,0 | Loaders:w@2,0 | Websites:x@3,0
Bloom filter:cache@0,1 | Reader:w@2,1 | File storage:st@3,1
Addresses > Queue per website
Queue per website > Loaders
Loaders <> Websites
Loaders > Reader
Reader > File storage: text
Reader > Bloom filter: links, in one form
Bloom filter +> Addresses: only new ones
::

"I go through it. An address comes out of the store and goes into the queue of its website. (The store and these queues together are called the **URL frontier**.) A loader takes one from there, loads the page and waits a moment. The reader keeps the text and finds the links. Each link is brought into one form. The Bloom filter throws out the known ones. The new ones go back to the beginning."

## 5. Go deep (11 minutes)
### Polite
In books this is called **politeness**.

::flow One queue per website
New addresses:s@0,1 | Sorter by website:hl@1,1 | shop.com:q@2,0 | Worker 1:w@3,0
news.com:q@2,1 | Worker 2:w@3,1
blog.org:q@2,2
New addresses > Sorter by website
Sorter by website > shop.com
Sorter by website > news.com
Sorter by website > blog.org
shop.com > Worker 1
news.com > Worker 2
blog.org > Worker 2
::

"Each website has its own queue, and each queue belongs to exactly one worker. So two machines can never ask the same website at once. That is one key in Kafka, or a shard by website. Before the first visit I read `robots.txt`. There the owner writes what I may not visit."

::lanes Worker 2 uses the pause of one website for the other one
x: 0, 1 s, 2 s, 3 s, 4 s, 5 s
lane news.com :: 0-0.5 load:ok; 0.5-2 pause:dim; 2-2.5 load:ok; 2.5-4 pause:dim; 4-4.5 load:ok
lane blog.org :: 0.8-1.4 load:cool; 1.4-3 pause:dim; 3-3.6 load:cool; 3.6-5 pause:dim
::

"The pause is not wasted. In the meantime the worker loads something from another website."

### Seen before?
"50 billion links, and most are known. I ask a Bloom filter: 'surely new' or 'probably known'. For 10 billion addresses it needs 12.5 GB, the full list would need 1,000 GB. If it is wrong now and then, I miss a page. We agreed that this is fine."

::note All of these are the same page
HTTPS://Shop.com/lamp || large letters in the name
https://shop.com/lamp/ || a slash at the end
https://shop.com/lamp?utm_source=mail || advertising marks
https://shop.com/lamp#reviews || a place inside the page
::

"But first I bring each address into one form: the name of the website in small letters, no marks from advertising, nothing after the `#`. And 300 websites print the same news text. A hash of the content finds exact copies, so I keep the text only once."

### Which page first?
::stack Which page first?
cols: Sign | Example
{good} Many links lead to it | The start page of a newspaper
{tcp} It changes often | News: every 10 minutes
{eth} Near the start page | Three clicks deep is less important
{plain} Old and never changed | Once in three months is enough
::

### Traps
"A calendar has a link 'next month', up to the year 9999. So each website gets a limit: at most so many pages, at most 15 steps deep. And if the last 100 pages looked the same, I stop there."

### Nothing gets lost
::seq First save, then tick off
Queue of shop.com | Worker | File storage
0>1: shop.com/lamp
1: loads the page
1>2: save
2+>1: saved
1+>0: done, you may delete it
::

"Save first, then tick off. If the worker dies in between, the page is loaded a second time. That does no harm."

### Coming back
::steps The rhythm finds itself
Changed since last time? | Come back in half the time
Not changed? | Come back in twice the time
Ask cheaply | `If-Modified-Since`: "304, nothing new" costs almost nothing
::

### When something breaks
::stack Four bad days
cols: What happens | What we do
{plain} A website answers very slowly | Give up after 10 seconds, and make its pause longer
{plain} A website is down | Try again after an hour, then after a day
{plain} The Bloom filter is lost | Build it again from the table of the pages
{plain} One worker dies | Its queues go to another worker
::

## 6. Finish (2 minutes)
1. "The weakest point is a huge website with a hundred million pages. With one page per second it would take three years. Such an owner I would ask, and then load several pages at once."
2. "I watch pages per second, how many errors each website gives, and how old the next address in the queues is."
3. "With more time I would talk about pages that only JavaScript builds. They need a real browser and cost ten times as much."

## Compare with your sheet
::stack One point for each line
cols: Did you have it? | Why it matters
{good} 400 per second, about 1,000 open lines | You saw that waiting costs nearly nothing
{good} One queue for each website | This is what they wait for
{good} A Bloom filter, and you say what its mistake means | You choose a tool for a reason
{good} Addresses in one form, a limit against traps | You have thought of the real web
{good} Save first, then tick off | A crash loses nothing
::

## The official words
| They say | It means |
| **URL normalization** | Many ways to write one address become one |
| **SimHash (near duplicates)** | Finds texts that are almost the same |

!! Each website has its own queue, and each queue belongs to one worker. So I am polite without any lock.
!! A Bloom filter says "surely new" or "probably known". Its mistake costs me a page, and that is fine here.
!! First save, then tick off. A page may be loaded twice, but it is never lost.

?? 400 pages per second, a page takes one second. How many lines are open at the same time?
About 400, with reserve 1,000. They mostly wait, so ten machines are enough.
?? Why is a Bloom filter all right for the crawler, but not for the clicks that cost money?
Here a mistake costs one page. There it would lose a paid click.
?? What do you do with an address before you ask if it is known?
Bring it into one form. Otherwise the same page looks like four pages.
?? What is a crawler trap, and what helps?
A website with endless new addresses, like a calendar. A limit for pages and depth.
?? How often do you visit a page again?
If it had changed: in half the time. If not: in twice the time.
