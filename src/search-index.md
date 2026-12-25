title: Search: from the word to the text
sum: Ten million texts, and the answer in ten milliseconds. How the word list at the end of a book makes that possible, how the best hit comes first, and how the search stays in step with the database.
words: search inverted index elasticsearch opensearch lucene tokenizer stemming bm25 ranking relevance fuzzy filter facet full text embedding vector hybrid
---
A shop has 10 million products, and Anna types "red lamp". In SQL you could write `WHERE text LIKE '%lamp%'`. But then the database must read **every** text from the beginning to the end. An index does not help here, because it is sorted by the first letters, and "lamp" may stand anywhere.

::bars Searching 10 million texts
scale: log
LIKE '%lamp%' | about 30 seconds | 30000 | hot
Inverted index | about 10 ms | 10 | good
::

## Turn it around
> ex: The last pages of a thick book|You want to find "volcano". You do not read 600 pages. You look into the word list at the end: "volcano, pages 12, 87, 340".

Looking for words inside texts is called **full-text search**. A search engine for it makes such a list for all texts. Instead of **text to words** it stores **word to texts**. This is called an **inverted index**, and it is the one thing you must be able to draw:

::tables Turned around: the inverted index
[texts] id, text
1, Red lamp for the desk
2, Blue lamp
3, Red shoes
4, Lamps in red and blue
op becomes
[inverted index] word, found in
blue, 2 + 4
desk, 1
lamp, 1 + 2 + 4 !cool
red, 1 + 3 + 4 !ok
shoe, 3
::

"red lamp" now means: take the list of *red*, take the list of *lamp*, keep what is in both.

::cells Both lists together: texts 1 and 4
row red: 1:ok, 3, 4:ok
row lamp: 1:ok, 2, 4:ok
row both: 1:ok, 4:ok
::

## How a text becomes words
Text 4 says "Lamps", but the list says "lamp". Before a text is stored, it goes through a small factory. **The question goes through the same factory.** Otherwise nothing would fit.

::steps "The Lamps in RED!"
Cut into words | The, Lamps, in, RED | 4 words
Small letters | the, lamps, in, red | 4 words
Leave out very common words | lamps, red | 2 words
Back to the stem | lamp, red | "lamps" becomes "lamp"
::

The first step has the name **tokenizing**, the last one **stemming**. A part number like `AB-1200-X` must not be cut into pieces. So you say for each field if it is a **text** (cut into words) or a **keyword** (stays in one piece, for filters).

## The best one first
A thousand products contain "red" and "lamp". Which one comes first? Putting them in order is called **ranking**, and how well a text fits is its **relevance**. The usual formula has the name **BM25**. You need not know it by heart, only its three questions:

::stack What makes a text a good match?
cols: Question | More points if | Why
{good} **How often is the word in this text?** | Often, but the tenth time counts little | A text that says "lamp" 3 times is probably about lamps
{tcp} **How rare is the word in general?** | Rare | "the" is everywhere and says nothing. "volcano" says a lot
{ip} **How long is the text?** | Short | One hit in a title is worth more than one in a long text
::

Then come other things: how often it is bought, whether it is in stock, what this person likes. So large shops work in two rounds:

::flow First quick, then clever
10 million texts:db@0,0 | Inverted index and BM25:s@1,0 | Best 1,000:cache@2,0
Clever model:hl@2,1 | Best 10:ok@1,1
10 million texts > Inverted index and BM25
Inverted index and BM25 > Best 1,000: 10 ms
Best 1,000 > Clever model
Clever model > Best 10: 30 ms
::

It is the same idea as with the restaurants and the taxis: **first cheap for all, then expensive for the few best.**

And one difference interviewers like: a **search word** decides how good a hit is. A **filter** ("in stock", "under 50 dollars") only says yes or no. A filter is quicker, and its result can be kept in memory.

## Typing mistakes
Anna types "lapm". How far is that from "lamp"? Count the changes: add a letter, remove one, replace one, or swap two neighbours. The engine also accepts words that are one or two changes away. This is called **fuzzy search**.

::cells One swap: distance 1
row Typed: l:ok, a:ok, p:hot, m:hot
row Meant: l:ok, a:ok, m:hot, p:hot
brace 2-3: these two are swapped
::

## Many machines
The index is cut into shards by the number of the product, and each shard has copies. The question goes to **all** shards, and the best answers are put together. This is the "scatter and gather" from day 5.

::flow Ask all, merge the best
Question:c@0,1 | Coordinator:lb@1,1 | Best 10 of all:ok@3,1
Shard 1:db@2,0
Shard 2:db@2,1
Shard 3:db@2,2
Question > Coordinator
Coordinator > Shard 1
Coordinator > Shard 2
Coordinator > Shard 3
Shard 1 +> Best 10 of all: its best 10
Shard 2 +> Best 10 of all
Shard 3 +> Best 10 of all: its best 10
::

## The search is only a copy
The best known search engine is **Elasticsearch**. (OpenSearch is its sister.) It is a second home for a **copy** of your data. The truth lies in the database.

::flow Changes flow into the search index
Shop:c@0,0 | Database, the truth:db@1,0 | Stream of changes:q@2,0
Search question:c@0,1 | Search index, a copy:db@1,1
Shop > Database, the truth: new price
Database, the truth > Stream of changes
Stream of changes > Search index, a copy
Search question > Search index, a copy
::

Why does the shop not simply write into both? You know this hole from day 7: it could die between the two. So the search listens to the changes of the database (CDC), and follows one or two seconds later. If the index breaks, you build it again from the database.

> tip: What to say|"The search is a copy that follows the database about a second later. The product page itself reads from the database, so the price there is always right."

## By words, or by meaning?
"cheap phone" should also find "affordable mobile", although no word is the same. For this an AI model turns each text into a long list of numbers, an **embedding**. Texts with a similar meaning get similar numbers.

::flow Meaning as numbers
cheap phone:c@0,0 | AI model:hl@1,0 | 0.21, 0.83, 0.10 ...:s@2,0
affordable mobile:ok@1,1 | Nearest neighbours:db@2,1
cheap phone > AI model
AI model > 0.21, 0.83, 0.10 ...
0.21, 0.83, 0.10 ... > Nearest neighbours: who is close?
Nearest neighbours +> affordable mobile
::

Words are better for names, part numbers and error codes. Meaning is better for questions in normal language. So today many shops ask both and join the two lists.

## The official words
| They say | It means |
| **Analyzer, tokenizer, stemming** | Cut into words and make them alike |
| **TF IDF, BM25** | Points for how well a text fits |
| **Facet (aggregation)** | Counting by group, like "red (12)" |
| **Vector search, hybrid search** | Same meaning in other words, and both ways together |

!! An inverted index says for each word in which texts it stands. The question goes through the same steps as the texts.
!! First quickly for all, then carefully for the best thousand.
!! The database is the truth. The search is a copy that follows its changes, about a second behind.

?? Why does LIKE '%lamp%' not use a normal index?
The index is sorted by the first letters. "lamp" may stand anywhere in the text, so everything must be read.
?? What is an inverted index?
A list that says for each word in which texts it stands.
?? Why must the question go through the same steps as the texts?
The text was stored under "lamp". If you searched for "Lamps" unchanged, you would find nothing.
?? "the" and "volcano" are both in the question. Which one counts more?
"volcano", because it is rare.
?? A price has just changed, and the search still shows the old one. Why?
The search is a copy and follows a moment later. The product page reads from the database.
