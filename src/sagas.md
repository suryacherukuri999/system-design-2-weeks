title: Sagas: all or nothing over several services
sum: One trip needs a flight, a hotel and a car from three companies, and the third one says no. Two ways to handle that, and the one that nearly everybody takes.
words: saga two-phase commit 2pc distributed transaction compensation orchestration choreography orchestrator pending confirmed try confirm cancel temporal microservices
---
Anna books a trip: a flight, a hotel, a car. Three companies, three databases. Flight: booked. Hotel: booked. Car: "Sorry, nothing free." Now Anna has half a trip.

In **one** database this would be easy: a transaction, all or nothing (day 4). Over several databases it is called a **distributed transaction**, and there nobody stands above the three. The same happens inside one company, if orders, payments and the warehouse are three services, each with its own data (day 7).

> tip: The first question|"Could these data live in one database?" What always changes together should live together. Then you need nothing from this lesson. Interviewers like to hear this first.

## Way 1: first ask everybody, then do it
One leader asks all: "Can you do it? Please promise." Only when all have promised, it says: "Do it." This is called **two-phase commit (2PC)**.

::seq First ask, then decide
Leader | Flight | Hotel
0>1: can you do it?
0>2: can you do it?
1: locks the seat
2: locks the room
1+>0: yes, I promise
2+>0: yes, I promise
--- everybody has promised
0+>1: do it
0+>2: do it
::

It is really all or nothing. But look at the price:

::stack What it costs
cols: The catch | Why
{hot} Everybody holds locks | Until all have answered, nobody else can book this seat
{hot} The leader dies after "I promise" | The others may not go on and may not go back. They stand and wait
{warm} Everybody must be there | One company is down, and nothing works at all
{warm} Everybody must know the method | A bank or an airline does not let you lock its rows
::

So you find it **inside** databases, between their shards. Between services and companies hardly anybody uses it.

## Way 2: step by step, and each step has a way back
A **saga** is a chain of small normal transactions. Each step counts at once. And for each step you know from the beginning how to make it good again.

::flow A saga: forwards, and the way back
Flight:s@0,0 | Hotel:s@1,0 | Car:bad@2,0
Cancel flight:x@0,1 | Cancel hotel:x@1,1
Flight > Hotel
Hotel > Car
Car => Cancel hotel: no car free
Cancel hotel => Cancel flight
::

The way back is not a time machine. The old step stays visible, and a **new** step balances it. The word for this new step is *compensation*:

::stack What stays behind
cols: The step | The opposite step | What stays
{good} Reserve a lamp | Let it go | For two minutes somebody saw "sold out"
{plain} Charge 80 dollars | Pay 80 dollars back | Two lines on the bank statement
{warm} Send an email | Send another one: "Sorry" | Anna has read both
{hot} Hand over the parcel | Ask for it back | Days, and perhaps it never comes
::

### The order of the steps
From this table you see at once how to sort them:

::steps Easy to take back first, impossible last
Check | Is the address right? Is the card valid? | costs nothing
Reserve | The lamp, the room, the seat | easy to take back
Decide | Take the money | the turning point
Then only forward | Send the parcel, send the email | repeat until it works
::

You have used this order in the ticket shop already: hold the seat, reserve the money, sell, take the money.

## Who leads?
You know the two ways from day 7. Now you see what they mean when something goes wrong.

::seq One leader knows the plan
Leader | Payments | Warehouse
0>2: reserve 1 lamp, order 7
2+>0: done
0>1: charge 80, order 7
1=>0: card refused
0=>2: let the lamp go
2>0: done
0: order 7 is cancelled
::

::stack Each reacts, or one leads?
cols: | Each one reacts (choreography) | One leader (orchestration)
{plain} Where is the plan? | A bit in each service | In one place
{plain} "Where is order 7 now?" | Search in all of them | Ask the leader
{plain} The way back | Each one must know its part | The leader does it
{good} Good for | Two or three steps | Four steps and more, and money
::

### The leader keeps notes
It can die in the middle. So it writes down each step **before** and **after** it:

::tables The notes of the leader
[saga_steps] order, step, state
7, reserve lamp, done !ok
7, charge 80, failed !hot
7, let lamp go, running !warm
::

After a restart it reads "let lamp go: running". Did it happen or not? It cannot know. So it asks again, with the same key, and that is harmless (day 3). There are ready programs that keep such notes for you, for example **Temporal** or AWS Step Functions.

## The others see the half
After step 1 the lamp is gone from the shelf, although the order may still fail. In one database nobody would see that. Here everybody can. So give the half an honest name:

::flow The state says what you may rely on
pending:cache@0,0 | confirmed:ok@2,0 | cancelled:bad@2,1
pending +> confirmed: all steps worked
pending => cancelled: one failed, all taken back
::

While it says "pending", nobody packs a parcel.

## Better still: reserve with an end
Do not book at once. Ask each company for a **reservation that ends by itself**:

::lanes Everything is held until it is sure
x: 12:00, 12:05, 12:10, 12:15
lane Flight :: 0-2 reserved until 12:15:warm; 2-3 booked:ok
lane Hotel :: 0-2 reserved until 12:15:warm; 2-3 booked:ok
lane Car :: 0-1 asking; 1-2 reserved:warm; 2-3 booked:ok
::

All said yes? Confirm all. One said no, or your program has died? Then you have to do **nothing**. At 12:15 everything is free again by itself. It is the held seat from this morning, only with three companies.

## Four bad days
::stack What if...
cols: What happens | Then
{plain} The answer to "charge" got lost | Ask again with the same key. No second charge
{plain} The way back fails too | Repeat, with longer and longer pauses
{hot} It still fails after a day | A list for people. Somebody looks at it. Never silence
{plain} Saved, but the next service was never told | The outbox (day 7)
::

## The official words
| They say | It means |
| **Compensating transaction** | The step that undoes an earlier one |
| **TCC (try, confirm, cancel)** | Reserve, then take it, or let it go |

!! There is no transaction over several services. So I take a saga: small steps, and each one has an opposite step.
!! What is easy to take back comes first. What cannot be taken back comes last.
!! One leader writes down each step, so after a crash it knows where it was and goes on with the same key.

?? Why is two-phase commit rare between services?
Everybody holds locks and must be there. If the leader dies, those who have promised stand and wait. And other companies do not offer it.
?? What is the difference between an opposite step and a rollback?
A rollback makes as if nothing had happened. An opposite step is a new action, and the old one stays visible.
?? Where do you put "send the email"?
At the very end. It cannot be taken back.
?? The leader dies after it has sent "charge". What does it do after the restart?
It reads its notes and sends "charge" again with the same key. If it was already done, the old answer comes back.
?? What is good about a reservation with an end time?
If something breaks in the middle, everything becomes free again by itself.
