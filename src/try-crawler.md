title: Your turn: design a web crawler
sum: A robot that visits a billion web pages a month, never the same one twice, and never disturbs anybody. 30 minutes with your sheet of paper.
words: practice design web crawler spider robot exercise hints your turn
clock: 30
---
A search engine must first read the web. The program that does this follows links from page to page, day and night. It is called a **crawler**. The idea is simple. The interviewer waits for the details.

> note: The question|"Design a web crawler. It starts with some known pages, loads them, finds the links in them, and goes on. The texts are kept for a search engine."

::seq From outside
Crawler | Website | Storage
0>1: GET /lamp
1+>0: the page
0>2: keep the text
0: finds 50 links in it
0: which of them are new?
0>1: the next page, but not at once!
::

## Your clock
::lanes 30 minutes
x: 0, 5, 10, 15, 20, 25, 30
lane Ask :: 0-0.8 4 min:cool
lane Numbers :: 0.8-1.4 3 min:cool
lane API and tables :: 1.4-2.2 4 min:cool
lane Drawing :: 2.2-3.8 8 min:ok
lane Go deep :: 3.8-6 11 min:hot
::

When it rings, take two more minutes for the finish: the weakest place, what you would watch, and what you would do next.

## If you ask, you get these answers
::stack The interviewer answers
cols: You ask | They answer
{plain} How many pages? | 1 billion a month
{plain} How large is a page? | About 100 KB, when it is packed
{plain} How many links does a page have? | About 50
{plain} Must we come back to look for changes? | Yes. News often, old pages rarely
{plain} What must never happen? | A small website may never suffer from us
{plain} May we miss a page now and then? | Yes, that is fine
{plain} Pages behind a login, pictures, films? | No
::

## Draw this, and fill the gaps
::flow It goes round and round
Addresses to visit:q@0,0 | Loaders:w@1,0 | Websites:x@2,0
? (1):x@0,1 | Reader, finds links:w@1,1 | ? (2):x@2,1
Addresses to visit > Loaders
Loaders <> Websites
Loaders > Reader, finds links
Reader, finds links > ? (2): the text
Reader, finds links > ? (1): 50 links
? (1) +> Addresses to visit: only new ones
::

## The heart of the question
::cells 400 pages per second, and ten of your machines are very quick
row Next addresses: shop.com/1, shop.com/2, shop.com/3, news.com/1, shop.com/4
note: shop.com runs on one small server. What happens to it if you simply work through this list?
::

## When the clock has rung
::steps You are good if you have this
Two sums | pages per second, and lines open at the same time
The circle | load, read, find links, throw out known ones
Politeness | never two requests to the same website at once
Seen before? | with little memory
A crash loses nothing | when exactly do you tick an address off?
::

!! It is a circle: take an address, load it, find links, keep only the new ones.
!! The difficult part is not speed. It is being polite and not going in circles.
!! An address is ticked off only when the page is saved.

?? Hint 1: How many pages per second, and how many at the same time?
1 billion a month. A page takes about a second to load, and most of that is waiting.
?? Hint 2: How do you make sure that only one machine visits shop.com at a time?
What if each website had its own small queue, and each queue only one worker?
?? Hint 3: How do you know which of 50 billion links are new?
You learned a helper for exactly this question today.
?? Hint 4: Are https://Shop.com/lamp and https://shop.com/lamp?utm_source=mail two pages?
No. So bring every address into one form first.
?? Hint 5: A calendar has a link "next month". What happens?
Your robot goes to the year 9999. Give each website a limit.
