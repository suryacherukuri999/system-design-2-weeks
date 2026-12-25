title: The ledger: money that nobody can doubt
sum: What happens when you pay by card, why "the balance is 70" is a bad way to store money, and the 500 year old trick that finds every missing cent.
words: ledger double entry double-entry bookkeeping card token pci authorize capture settlement cents decimal money states balance
---
Shops, taxis, games: sooner or later the interviewer says "and now they pay". You need a few ideas for it. They are old, simple, and few people know them.

## Who takes part when you pay by card?
::flow We never touch the card number
Anna:c@0,0 | Shop:s@1,0 | Payment company:x@2,0 | Banks:x@3,0
Shop's books:db@1,1
Anna > Shop: order
Shop > Payment company: 30 dollars
Payment company > Banks
Shop > Shop's books
Anna ~> Payment company: card number
::

The number of the card goes from Anna's browser **directly** to the payment company (Stripe, Adyen and others). The shop only gets a replacement such as `card_x71`, a **token**. If somebody steals the shop's database, there is no card number in it. There are strict rules for everybody who touches card numbers (they are called PCI), and so you do not have to follow most of them.

## Reserve, then take
A card payment has two steps, and you can use them apart:

::lanes The hotel and the lamp use the same idea
x: Monday, Tuesday, Wednesday, Thursday, Friday
lane Your card :: 0-3 30 dollars are reserved (authorize):warm; 3-4 30 dollars are taken (capture):ok
lane The shop :: 0-1 order:cool; 1-3 looks for the lamp:cool; 3-4 parcel leaves:ok
::

Is the lamp broken? Then let the reservation go. Anna has paid nothing, and there is no payment to give back. This is why the ticket shop reserves the money first.

## A payment is a small machine
::flow The states of a payment, and nothing else is allowed
created:s@0,0 | sent:cache@1,0 | paid:ok@2,0 | given back:x@3,0
failed:bad@1,1
created > sent
sent +> paid
sent => failed
paid > given back
::

Write each step down **before** you do it. So after a crash you always know where you were.

## The worst case is silence
You ask the payment company, and no answer comes. Is the money taken or not? You learned on day 3: you cannot know it. So there are two rules.

::seq The key was saved before the first try
Our service | Our database | Payment company
0>1: pay-7: sent, key 8f3a
0>2: charge 30, key 8f3a
2: takes the money
2x>0: done || the answer gets lost
wait 0: 10 seconds, nothing
0=>2: charge 30, key 8f3a || the same key!
2+>0: this one was already paid
0>1: pay-7: paid
::

1. **Save the key before the first try.** After a crash you would not know it any more, make a new one, and Anna pays twice.
2. **Never answer "failed" after silence.** The right word is "not clear yet". Ask again with the same key, or wait for a message from the payment company.

## Do not store the balance. Store the movements
A beginner writes: "Anna's balance = 70". Tomorrow it says 55. Why? Nobody can tell you. Was it a mistake, a thief, a refund?

So write down each **movement**, and never change it. A list like this is a **ledger**. And there is a trick in it that merchants have used for 500 years: every movement is written **twice**. What one account loses, another one gets. This is called **double-entry bookkeeping**.

::tables Anna pays 30 dollars, and 1 dollar is our fee
[entries] payment, account, amount
pay-7, Anna's card, -30.00 !hot
pay-7, seller Ben, +29.00 !ok
pay-7, our fee, +1.00 !ok
::

::cells The sum of every payment is zero. Always
row pay-7: -30:hot, +29:ok, +1:ok, = 0
row pay-8: -50:hot, +48:ok, +2:ok, = 0
row back-7: +30:ok, -29:hot, -1:hot, = 0
note: back-7 gives the money of pay-7 back. The old lines stay where they are
::

What do you win?
- **Every cent can be explained**, also in five years.
- **A mistake shows itself.** If the sum is not zero, an alarm rings.
- **Nothing is ever changed or deleted.** A mistake is made good by a new, opposite entry. It is the saga again, on paper.

All entries of one payment go into the database in **one transaction**. This is a clear case for SQL.

### And the balance?
The balance of Ben is the sum of all his entries. Nobody wants to add up a million lines for each look, so you keep a ready number beside it:

::flow The entries are the truth, the balance is only a quick copy
Entries of Ben:db@0,0 | Sum:hl@1,0 | Balance 1,240.50:cache@2,0
Entries of Ben > Sum
Sum > Balance 1,240.50
::

If the two ever differ, the entries are right, and the balance is made again. You know this pair from day 4: the original and the copy.

## Count in cents
> warn: 0.1 + 0.2 is not 0.3|For a computer it is 0.30000000000000004. Numbers with a point are a little inexact inside. So store whole cents: 3000 instead of 30.00.

And decide what happens with the last cent. Three friends share 10 dollars:

::cells Somebody must get the last cent
row Wrong: 3.33, 3.33, 3.33, one cent is lost:hot
row Right: 3.34:ok, 3.33, 3.33, = 10.00:ok
::

## The official words
| They say | It means |
| **Append only (immutable)** | Old lines are never changed |
| **Reconciliation** | Compare our book with the one of the bank |
| **Settlement** | The step in which the money really moves between the banks |
| **Minor units** | Cents as whole numbers, never 0.1 plus 0.2 |

!! I never store only a balance. I store movements, each one twice, and the sum is always zero.
!! Entries are never changed. A mistake is made good by an opposite entry.
!! The key is saved before the first try. After silence the state is "not clear", never "failed".

?? Why does the shop never see the card number?
It goes from the browser directly to the payment company. The shop gets only a token, so a thief finds no card numbers.
?? What is the use of reserving money first?
If something fails, the reservation is let go, and nothing has to be paid back.
?? Anna paid 30, the fee is 1. Which entries do you write?
Minus 30 for Anna, plus 29 for the seller, plus 1 for us. The sum is zero.
?? A wrong entry stands in the books. Do you delete it?
No. A new, opposite entry makes it good.
?? Why whole cents?
Numbers with a point are slightly inexact in computers, and money must be exact.
