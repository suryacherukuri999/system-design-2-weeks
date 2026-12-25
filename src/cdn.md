title: CDN: a copy in a city near you
sum: Distance is the slowest thing of all. A CDN keeps copies in hundreds of cities. How they get there, how they are renewed, and what to do with private files.
words: cdn content delivery network edge origin pop cache hit miss anycast ttl max-age s-maxage purge versioned file names origin shield signed url
---
Your servers stand in Dallas. A user in Delhi opens your page. Each question needs about 230 ms there and back, and a page has many of them. You cannot make light quicker. But you can put a **copy near the user**. A company that does this for you, with servers in hundreds of cities, is a **CDN** (content delivery network).

::flow Far away, or around the corner
User in Delhi#1:c@0,0 | Origin in Dallas#1:s@2,0
User in Delhi#2:c@0,1 | CDN server in Delhi:cache@1,1 | Origin in Dallas#2:s@2,1
User in Delhi#1 => Origin in Dallas#1: 230 ms, every time
User in Delhi#2 +> CDN server in Delhi: 10 ms
CDN server in Delhi ~> Origin in Dallas#2: rarely
::

Two words: the server of the CDN near the user is the **edge**. Your own place is the **origin**.

## The first one waits, the others do not
::seq A miss, then many hits
User 1 | CDN in Delhi | Origin in Dallas | User 2
0>1: photo.jpg?
1=>2: photo.jpg? || a **miss**, 230 ms
2>1: here, keep it for a day
1>0: here it is
3>1: photo.jpg?
1+>3: here it is || a **hit**, 10 ms
::

Nobody had to load the photo up to the CDN. It fetched it when somebody wanted it for the first time. That is called **pull**, and it is the normal way. For a new film or a big game you may put the files there the day before. That is **push**.

## How does the user land in the nearest city?
Either DNS gives everybody a different number (you know this from [the lesson about DNS](dns.html)). Or all cities have the **same** number, and the network takes the shortest road by itself. This is **anycast**.

::flow Anycast: the same address in every city
User in Delhi:c@0,0 | Delhi, 1.2.3.4:ok@1,0
User in Paris:c@0,1 | Paris, 1.2.3.4:ok@1,1
User in Delhi +> Delhi, 1.2.3.4: shortest road
User in Paris +> Paris, 1.2.3.4: shortest road
::

If one city is dead, the roads change by themselves and lead to the next one.

## What goes onto a CDN?
::stack Three kinds of things
cols: Kind | Example | How long
{good} **Same for everybody, rarely changes** | Photos, videos, styles, scripts | Days to a year
{tcp} **Same for everybody, changes** | News page, product list | Seconds to minutes
{hot} **Different for each person** | Your cart, your balance | Not stored. But the way to the origin is still quicker
::

You decide this with one line in your answer:

::note What your server writes on it
HTTP/1.1 200 OK ||
Cache-Control: public, max-age=60, s-maxage=600 || the browser may keep it for 60 seconds, the CDN for 600
ETag: "v7" || a fingerprint, to ask later: is it still the same?
::

For things that belong to one person you write `private` (only the browser may keep it) or `no-store` (nobody may).

> warn: The worst mistake with a CDN|The page "My account" is kept by accident, and the next visitor sees the account of somebody else. So everything with personal data gets `private` or `no-store`.

## You changed a file. How does everybody get the new one?
Your new script is ready, but the CDN and a million browsers still hold the old one. The best trick: **never change a file. Give it a new name.**

::flow The page is young, the files are old
index.html, 1 minute:hl@0,0 | app.81bc.js, 1 year:ok@1,0
app.3f9a.js, 1 year:x@1,1
index.html, 1 minute +> app.81bc.js, 1 year: now names this one
index.html, 1 minute ~> app.3f9a.js, 1 year: named this one
::

The page itself is young: it is asked for again after a minute. The files with a number in the name may stay for a year. If you must throw something away at once, you can tell the CDN to delete it. This is a **purge** and takes some seconds. It does not reach the copies in the browsers.

## 300 cities, one question
If each city fetched each file from you, that would be 300 questions per file. So one large cache stands in between.

::flow Only one question reaches your own servers
Delhi:cache@0,0 | Middle cache, Mumbai:hl@1,1 | Origin:s@2,1
Chennai:cache@0,1
Pune:cache@0,2
Delhi > Middle cache, Mumbai
Chennai > Middle cache, Mumbai
Pune > Middle cache, Mumbai
Middle cache, Mumbai > Origin: once
::

## It helps even when it may not keep anything
The cart of Anna is different from the cart of Ben, so it cannot be kept. But TCP and TLS now say hello to a machine around the corner, and from there an open line leads to you.

::lanes A page that cannot be stored, still quicker
x: 0, 230 ms, 460 ms, 690 ms
lane Without CDN :: 0-1 TCP:hot; 1-2 TLS:hot; 2-3 ask and answer
lane With CDN :: 0-0.3 hello:ok; 0.3-1.3 ask and answer
::

## Files that not everybody may see
A film that was paid for must also be quick. Your server gives the user a link that is only good for a short time. It carries a signature, which nobody can make without your secret.

::seq A signed link: the CDN can check it alone
User | App server | CDN
0>1: I want to watch film 7
1: has the user paid?
1>0: film7?until=18:30&sign=a91f
0>2: film7?until=18:30&sign=a91f
2: signature right, not 18:30 yet
2+>0: the film
::

## Is it worth it? A quick sum
1 million users look at 50 small photos of 200 KB each day.

::steps Say it like this
Photos | 1 million × 50 | 50 million a day
Data | 50 million × 200 KB | 10 TB a day
The CDN answers 95% | 5% are left for you | 0.5 TB a day
::

The CDN also stops most attacks, because it has far more room than one attacker can fill. When do you **not** need it? When all users sit near your servers, or when nearly every answer is different for each person.

## The official words
| They say | It means |
| **PoP (point of presence), edge** | One of the many small places near the users |
| **Cache hit ratio** | How many of 100 are answered by the near place |
| **Versioned URL** | The version is in the name, so an old copy disturbs nobody |
| **Origin shield** | One more level in front of the origin |

!! Distance is the slowest part, so photos, videos and scripts go to a CDN near the user.
!! Files get a new name for each version and may be kept for a year. The page itself is kept for a minute.
!! Private files get a signed link with a time limit, so the CDN can still deliver them.

?? What is a miss, and what is a hit?
Miss: the edge does not have the file and must fetch it from the origin. Hit: it has it and answers at once.
?? How do you bring a new version of a script to everybody at once?
Give it a new file name, and let the page point to the new name.
?? What is anycast?
Many cities have the same address, and the network leads each user to the nearest one.
?? Does a CDN help for a page that is different for each user?
A little: the hello for TCP and TLS happens nearby, and an open line leads to your servers.
?? How can a CDN deliver a paid film only to the right person?
With a signed link. It holds a time limit and a signature that the CDN can check by itself.
