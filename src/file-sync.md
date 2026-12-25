title: The same files on all my devices
sum: One word changes in a file of 1 GB. How only 4 MB travel, how the other devices hear about it, and what happens when two people change the same file.
words: file sync dropbox google drive blocks hash content addressed deduplication versions conflict change log cursor garbage collection sha-256
---
Anna changes one sentence in a file on her laptop. A moment later it is on her phone. How do the devices stay the same, without sending everything all the time?

## The main idea: blocks with a name
Should the whole gigabyte travel for one sentence? No. Each file is cut into **blocks** of 4 MB. And each block gets a name that is calculated from its content. You know such a calculation from day 5: a **hash**. The same content gives always the same name. If one letter changes, the name is completely different.

::cells Only block 3 has changed
row Before: a81f, 9c22, 77b0:dim, e5d1
row After: a81f:ok, 9c22:ok, 41aa:hot, e5d1:ok
brace 2: only this one is sent. 4 MB, not 1 GB
::

Sending only what is different is called **delta sync** (delta means difference).

> ex: A folder with loose pages|You do not copy the whole folder for your colleague. You take out page 3 and put in the new page 3. All other pages are the same ones as before.

A file is now only a **list of names**. And a new version is a new list:

::tables Two versions of one file
[versions] file, version, blocks, when
plan.pdf, 1, a81f 9c22 77b0 e5d1, Monday
plan.pdf, 2, a81f 9c22 41aa e5d1, Tuesday !ok
op only one block is new
::

This simple trick brings four gifts:

::stack Same content, same name
cols: The gift | Why
{good} **Small changes are quick** | Only new blocks travel
{tcp} **Going on after a break** | A block that has arrived is done
{ip} **Old versions cost nearly nothing** | They share their blocks
{eth} **Every content is stored only once** | 10,000 people keep the same film. We keep its blocks once
::

The last one is called **deduplication**.

::bars 10,000 people keep the same film of 2 GB
Everybody has a copy | 20 TB | 20000 | hot
Blocks stored once | 2 GB | 2 | good
::

## Sending a change
::seq First ask, then send
Laptop | App server | File storage
0: a file changed, calculate the names
0>1: version 2 is a81f 9c22 41aa e5d1
1>0: I only miss 41aa, here is a signed link
0+>2: block 41aa
0>1: done
1: is 41aa really there? Then save version 2
1+>0: saved
::

The order is important: **first the blocks, then the list**. If something breaks in between, an unused block lies around, and a tidy-up finds it later. The other way round there would be a file with a hole.

## How do the other devices hear about it?
Each device keeps a line open, as in the chat. The message on it is very short: "there is something new". Then the device asks for everything after its last number. You know this bookmark from yesterday.

::seq The phone gets the change
App server | Phone | File storage
0>1: something is new
1>0: what came after number 1041?
0+>1: 1042: plan.pdf, version 2 = a81f 9c22 41aa e5d1
1: I have three of these blocks already
1>2: 41aa
2+>1: 4 MB
1: number 1042, done
::

::note The diary of Anna's account
1041: old.txt deleted || the phone has read up to here
1042: plan.pdf, version 2 || new
1043: photo.jpg, version 1 || new
::

Was the phone off for a week? It asks in the same way and gets everything. Nothing depends on whether the little message has arrived.

## Two people change the same file
Anna and Ben share a file. Both sit in a train without internet, and both change version 2. In the evening both come back.

::seq The second one gets a "no"
Anna | App server | Ben
0>1: new version, made from version 2
1+>0: fine, this is now version 3
2>1: new version, made from version 2
1=>2: no, we have version 3 already
2: keeps his file under a new name
2>1: "plan (copy of Ben).pdf"
1+>2: saved
::

This is the version number from [day 4](isolation.html), the optimistic way: write, and check that nobody was quicker. We cannot join two PDF files by ourselves. So nobody's work is thrown away. Both files stay, and a person decides.

## Deleting is not so easy
A block may belong to many files, also to files of other people. So it must not be deleted when **one** file is deleted.

::flow When may a block go?
Anna deletes a file:c@0,0 | Bin, 30 days:s@1,0 | List is deleted:s@2,0
Is it still in a list?:p@2,1 | Delete the block:bad@1,1 | Keep it:ok@3,1
Anna deletes a file > Bin, 30 days
Bin, 30 days > List is deleted
List is deleted > Is it still in a list?
Is it still in a list? => Delete the block: no
Is it still in a list? +> Keep it: yes
::

A job at night does this checking, slowly and carefully. A block too many costs some cents. A block too few is a lost file.

## The official words
| They say | It means |
| **Chunking** | Cutting a file into pieces |
| **Content addressed storage** | The fingerprint of a piece is its name |
| **Conflict copy** | Two changed it at once, so both are kept |
| **Garbage collection** | Taking away pieces nobody needs |

!! I cut files into blocks and name each block by its content. So only changed blocks travel, and the same content is stored once.
!! First the blocks, then the list of the blocks. So there is never a file with a hole.
!! If two people changed the same version, both files stay, and a person decides.

?? You change one word in a file of 1 GB. How much is sent?
One block of 4 MB, and the new list of names.
?? How does the server know which blocks are missing?
The laptop sends the names first. The server answers which of them it does not have.
?? Why must the blocks come before the list?
If the list came first and something broke, there would be a file with a hole.
?? What does a phone do that was off for a week?
It asks for everything after its last number.
?? Two people change the same version. What happens?
The first one is saved. The second one gets a "no", and the file is kept under a second name.
