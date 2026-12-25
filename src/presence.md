title: Chat 5: who is online, and who is typing
sum: The green dot looks like the easiest part of a chat. Then you count, and it needs more machines than all the messages. How to make it cheap.
words: presence online status last seen typing indicator heartbeat ttl redis fan-out flapping subscribe while looking privacy
---
A green dot beside the name of Ben: he is online. The official word for this is **presence**. It looks like nothing. But it changes much more often than people write. In the interview it is a favourite question for the last ten minutes.

## The simple way
Each phone sends a small **sign of life** (heartbeat) every 30 seconds. We write into Redis "Ben is here", with a lifetime of 60 seconds. If no sign comes, the entry disappears by itself.

::lanes One lost sign does not make Ben offline
x: 0, 30 s, 60 s, 90 s, 120 s, 150 s, 180 s, 210 s
lane Signs :: 0-0.5 yes:ok; 1-1.5 yes:ok; 2-2.5 lost:hot; 3-3.5 yes:ok
lane Entry in Redis :: 0-5 "Ben is here":ok; 5-7 gone:dim
lane We see :: 0-5 green dot:ok; 5-7 last seen:dim
::

> ex: The light in the kitchen|You see a light in your neighbour's kitchen, so somebody is at home. It goes out, but you do not think at once "they have moved away". You wait a little and look again.

## Now count it
::steps Is this cheap?
Signs per second | 100 million phones / 30 seconds | 3.3 million
One Redis machine | about | 100,000 per second
Machines, only for a green dot | 3.3 million / 100,000 | 33
::

33 machines, and nearly every sign says the same as before: "still here". So we change one thing. The sign goes only to the **chat server**, which holds the line of Ben anyway. Redis hears about it only when something **changes**.

::flow "Still here" stays between the phone and its chat server
Ben:c@0,0 | Chat server 7:hl@1,0 | Who is where?:cache@2,0
Ben > Chat server 7: every 30 s
Chat server 7 => Who is where?: "he came", "he left"
::

::bars Writes per second into Redis
Every sign of life | 3.3 million | 3300000 | hot
Only coming and leaving | 100,000 | 100000 | good
::

The second number: 500 million people open the app 10 times a day. Each time they come and leave, that makes 10 billion changes a day, or 100,000 per second. And it is no extra table: the list "who is where" already knows it.

::tables One row for each person tells everything
[who is where] person, chat server, since
Anna, 1, 18:02 !ok
Ben, 7, 18:05 !ok
Cara, nowhere, last seen 17:40 !hot
::

## Who is told about it?
Ben comes online. He has 300 contacts. Shall we tell all of them? Count again:

::bars Messages per second
All real messages | 200,000 | 200000 | good
Each change to 300 contacts | 30 million | 30000000 | hot
::

30 million messages for something that nearly nobody looks at. So turn it round: only those are told who are looking **at this moment**.

::seq Anna opens the chat with Ben
Anna | App server | Who is where?
0>1: I am looking at Ben
1>2: is he there?
2+>1: yes, on server 7
1+>0: green dot
1: note: tell Anna while she looks
wait 1: Ben leaves
1>0: last seen 18:20
0>1: closes the chat
1: forget the note
::

And in the list of all chats? There the app asks once for the 15 names on the screen, and again when Anna pulls the list down.

## In the tunnel
The train of Ben goes through five tunnels. Without care his dot would jump: green, grey, green, grey. So we wait before we believe that he is gone.

::lanes Short breaks are not shown
x: 0, 1 min, 2 min, 3 min, 4 min, 5 min
lane The line :: 0-1 open:ok; 1.4-2 open:ok; 2.3-3 open:ok
lane Anna sees :: 0-4 green:ok; 4-5 last seen:dim
mark 3: Ben is really gone
::

Coming is shown at once, leaving after about a minute.

## "Ben is typing"
::seq The cheapest message of all
Ben | Our servers | Anna
0: begins to type
0>1: typing
1>2: typing
2: shows "Ben is typing" for 5 seconds
0>1: typing || again after 3 seconds
1>2: typing
0>1: a7 "At one o'clock?"
1>2: 59 "At one o'clock?"
2: the dots disappear
::

It is not saved, not numbered, and never sent again. If one is lost, nobody notices. It is sent only if Anna has this chat open.

## How careful must we be?
This is the thought that interviewers want to hear. Not everything in a chat is equally important:

::stack From very careful to careless
cols: What | Saved? | May it get lost? | May it be late?
{good} **A message** | Yes, on three machines | Never | A second
{tcp} **The ticks** | Yes, as one number | It comes with the next one | Some seconds
{eth} **Online** | Only in Redis | Yes | About a minute
{plain} **Typing** | Nowhere | Yes | No, then it is useless
::

You know the words for it from day 5: messages must be **correct**, the green dot must only be **quick**. And some people do not want to be seen at all. So look at their settings before you show anything.

## The official words
| They say | It means |
| **TTL** | No sign for a while, and the entry goes |
| **Flapping** | Online, offline, online, because the network is bad |

!! The phone sends its sign of life only to its chat server. Redis hears only when somebody comes or leaves.
!! I do not tell 300 contacts. I tell only those who are looking at this moment.
!! The status may be a minute old. A message may never be lost. So I treat them differently.

?? Why does one lost sign not make Ben offline?
The entry lives for 60 seconds, and signs come every 30. Only two missing signs in a row make it disappear.
?? What is wrong with writing every sign into Redis?
3.3 million writes per second, about 33 machines, and nearly all of them say "nothing has changed".
?? Who is told when Ben comes online?
Only people who have the chat with him open at this moment.
?? Why do we wait before showing "offline"?
Because short breaks are normal, for example in a tunnel. Otherwise the dot would jump all the time.
?? Is "Ben is typing" saved in the database?
No. It is sent once, shown for some seconds, and forgotten.
