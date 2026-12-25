title: CAP: when two machines cannot hear each other
sum: The line between two copies breaks. Give no answer, or perhaps an old one? The CAP theorem in simple words, and the ladder from strict to loose.
words: cap theorem pacelc consistency availability partition tolerance strong eventual linearizable causal read your writes monotonic reads consistency levels cp ap
---
> ex: Two bank branches|A bank has a branch in Dallas and one in Paris. After every payment they phone each other, so both books are equal. One day the phone line is dead. Anna stands in Paris and wants 100 dollars. Either the clerk says "sorry, not now": correct, but closed. Or the clerk pays and hopes that nobody took the money in Dallas: open, but perhaps wrong. There is no third way.

This is the whole **CAP theorem**. The three letters:

::stack C, A and P
cols: Letter | Means | In the bank
{tcp} **C**: consistency | Everybody sees the newest value | Both books are always equal
{good} **A**: availability | Every working machine gives an answer | Every branch is open
{hot} **P**: partition tolerance | It goes on although the line is broken | The phone line may fail
::

## The line breaks: two choices
"The line is broken" means: both machines work, but they cannot talk to each other. In books this is called a **partition**.

::seq Choice 1: correct, but closed (called CP)
Anna in Paris | Paris | Dallas
0>1: my balance?
1x>2: are you up to date?
1=>0: sorry, try again later || no answer is better than a wrong one
::
::seq Choice 2: open, but perhaps old (called AP)
Anna in Paris | Paris | Dallas
0>1: my balance?
1x>2: are you up to date?
1+>0: 500 dollars || maybe an hour old
wait 1: the line works again
1>2: my changes
2>1: my changes || now both are equal
::

> warn: "Choose two of three" is misleading|You cannot choose P away. Cables break, and somebody pulls out the wrong plug. So the real question is only: **when** the line is broken, do I stay correct or do I stay open? As long as the line works, you can have both.

## And on a normal day?
Even when nothing is broken, there is a choice: wait until all copies have the newest value (slower), or answer at once (perhaps old). You know this choice from the first lesson of today: synchronous or asynchronous.

::flow Two questions, in this order
Is the line broken?:hl@0,0 | Correct or open?:s@1,0
Correct or quick?:s@1,1
Is the line broken? > Correct or open?: yes
Is the line broken? > Correct or quick?: no
::

In books this longer version is called **PACELC**.

## How equal are the copies? A ladder
"Consistent" is not only yes or no. The highest step is called **strong consistency**, the lowest one **eventual consistency**. There are steps in between:

::stack From strict and slow to loose and quick
cols: Step | The promise | Take it for
{hot} **Strong** (also: linearizable) | As if there were only one copy. After a write everybody sees the new value | Money, the last seat, "is this name free?"
{eth} **Causal** | An answer never comes before its question | Chats and comments
{tcp} **Read your own writes** | At least you see your own changes | Your profile, your posts
{good} **Eventual** | If nothing new comes, all copies become equal after a while | Likes, views, feeds
::

### Strong
::lanes The balance is changed from 100 to 70
x: 0, 1, 2, 3, 4, 5
lane Anna writes :: 1-2 write 70:hot
lane Ben reads :: 0-0.8 100:cool; 2.2-3 70:ok
lane Cara reads :: 2.5-3.3 70:ok; 3.8-4.6 70:ok
::

**During** the write both answers are fine. **After** it only 70. The price: the copies must talk to each other for each write.

### Causal
::seq Without the promise a story becomes strange
Anna | Copy in Paris | Copy in Dallas | Dev
0>1: "I have lost my keys!"
0>1: "Found them!"
1~>2: "I have lost my keys!"
1~>2: Ben's "I am so glad" || arrives before "Found them!"
2=>3: lost keys, Ben is glad?!
::

### Eventual
::lanes For a short time the copies tell different stories
x: 0, 50 ms, 100 ms, 150 ms, 200 ms
lane Dallas :: 0-0.8 10 likes; 0.8-4 11 likes:ok
lane Paris :: 0-2 10 likes; 2-4 11 likes:ok
lane Delhi :: 0-3 10 likes; 3-4 11 likes:ok
mark 0.8: a like
mark 3: all equal again
::

"After a while" sounds terrible, but it is mostly less than a second. For the number of likes nobody will ever notice it.

## Which one do I take?
Never one answer for the whole app. Decide it **for each piece of data**:

::flow Ask from top to bottom
Is an old value dangerous?:hl@0,0 | Strong:ok@2,0
Must cause and effect stay in order?:s@0,1 | Causal:ok@2,1
Do people look at their own data?:s@0,2 | Read your own writes:ok@2,2
Eventual:ok@0,3
Is an old value dangerous? +> Strong: money, seats
Is an old value dangerous? > Must cause and effect stay in order?: no
Must cause and effect stay in order? +> Causal: chat
Must cause and effect stay in order? > Do people look at their own data?: no
Do people look at their own data? +> Read your own writes: profile
Do people look at their own data? > Eventual: no, likes
::

::stack One shop, four answers
cols: Part of the shop | Choice | Why
{hot} Payment, last item in stock | Correct | Wrong money is worse than a short break
{hot} "Is this user name free?" | Correct | It cannot be given twice
{good} Shopping cart | Open | Always accept, and check again at the payment
{good} Likes, "others also bought" | Open | Nobody minds a number that is two seconds old
::

> tip: A sentence that shows you understood it|"For the likes I take eventual consistency, a second of delay hurts nobody. For the last ticket I want strong consistency, and I accept that the sale stops for a moment when the machines cannot hear each other."

!! Lines break, so P is not a choice. When it happens, I choose between correct and open, and I choose for each feature.
!! On a normal day the choice is between correct and quick.
!! Strong for money and seats, read your own writes for profiles, eventual for likes.

?? What does CAP say in one sentence?
When two copies cannot talk to each other, you can stay correct or stay open, but not both.
?? The C in CAP and the C in ACID: are they the same?
No. In CAP: all copies show the same newest value. In ACID: the rules of the tables are kept.
?? What does "eventually consistent" mean?
If no new changes come, all copies are equal after a while. Mostly in less than a second.
?? You change your name, load again, and see the old name. Which promise is missing?
Read your own writes. After a change, read this user's own data from the leader for a short time.
?? A shopping cart: correct or open, when the line is broken?
Open. Always accept what people put in, and check the stock at the payment.
