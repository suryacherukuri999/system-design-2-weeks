title: Object storage: photos, videos and other files
sum: Large files do not go into the database. They go into file storage, straight from the phone, in parts, with a signed link. And nothing gets lost, although disks die every day.
words: object storage s3 blob file storage presigned url signed link upload multipart chunk thumbnail erasure coding durability storage class cold archive bucket
---
A user uploads a photo of 5 MB. Where does it go? Not into a table. A database is made for many small facts. A few million photos would make it huge, slow and expensive.

## Three kinds of storage
::stack A disk, a drive, a cloakroom
cols: Kind | It is like | Good for
{tcp} **Block storage** | A plain hard disk, only one computer uses it | The disk under a database
{ip} **Shared drive** | Folders that many computers can open | An office, old programs
{good} **Object storage** | A cloakroom: you give a thing and get a number | Photos, videos, backups, logs
::

For us the answer is nearly always **object storage** (also: blob storage): Amazon S3, Google Cloud Storage, Azure Blob. In our pictures it is the box "File storage".

- Each file is an **object** with a name (the key), for example `photos/7/81f3.jpg`. It lies in a **bucket**.
- You can write, read and delete an object. You cannot change a piece in the middle. A change means a new object.
- It grows without end, it is cheap, and it hardly ever loses anything.

The database keeps only the facts **about** the photo:

::tables Facts in the database, bytes in the storage
[photos] id, user_id, key, size, status
81, 7, photos/7/81f3.jpg, 5 MB, ready !cool
82, 7, photos/7/9ab0.jpg, 3 MB, uploading
op the key leads to the file
[object storage] key, bytes
photos/7/81f3.jpg, FF D8 FF E0 ... !cool
::

## Uploading: not through your servers
The simple way sends every byte through your app servers. Then they are busy with carrying boxes.

::seq The simple way: each byte travels twice
Phone | App server | File storage
0=>1: photo, 5 MB
1=>2: photo, 5 MB
2>1: saved
1>0: done
::

Better: the app server only gives **permission**, and the phone uploads directly. You know signed links from the CDN. Here the link allows uploading:

::seq The good way: a signed link for uploading
Phone | App server | File storage
0>1: I want to upload a photo, 5 MB
1: allowed? write a row "uploading"
1>0: link for photos/7/81f3.jpg, 10 minutes
0+>2: photo, 5 MB || directly
2>1: new object photos/7/81f3.jpg
1: set the row to "ready"
::

The link is like a ticket with small print. **You** decide what is on it:

::note What the link allows
PUT || only uploading, not reading or deleting
photos/7/81f3.jpg || only this one name. The server chooses it, not the user
5 MB, image/jpeg || only this size and this kind of file
until 14:10 || after ten minutes it is worthless
a signature || if anybody changes one letter, it is refused
::

In books it is called a **presigned URL**. Say this word, it is expected.

> warn: Never trust the file itself|A file called `photo.jpg` can be anything. Check after the upload what is really inside, before anybody else can see it.

## Large files: cut them
A video of 2 GB over a phone line. After 95% the train enters a tunnel. Start again? No: cut it into parts (also called **chunks**), and send only what is missing.

::cells Only the lost part is sent again
row First try: part 1:ok, part 2:ok, part 3:hot, part 4:ok, part 5:ok
row Second try: part 1:dim, part 2:dim, part 3:ok, part 4:dim, part 5:dim
ptr 2: only this one
::

With each part the phone sends a **check sum**, a short number calculated from the bytes. If the storage gets another number, the part was damaged and is sent once more. This is called a **multipart upload**.

## After the upload
The original is too large for a small phone screen. So workers make smaller pictures in the background.

::flow From the upload to the user
Upload:c@0,0 | Originals:st@1,0 | Queue:q@2,0
Ready files:st@0,1 | Make small sizes:w@1,1 | Check the file:w@2,1
CDN:cache@0,2 | All users:c@1,2
Upload > Originals
Originals > Queue: new file
Queue > Check the file
Check the file > Make small sizes: clean
Make small sizes > Ready files
Ready files > CDN
CDN +> All users
::

The people never load a file from your servers. They get it from the CDN, and for private files with a signed link.

## Why nothing gets lost
In a large data centre disks die every day. Two ways to survive that:

::cells Three full copies: any two may die
row Machines: photo:ok, photo:hot, photo:hot
brace 0: still there
brace 1-2: dead
::
::cells The clever way: 4 pieces of the photo and 2 calculated ones. Any two may die
row Machines: piece 1:cool, piece 2:hot, piece 3:cool, piece 4:hot, sum 1:ok, sum 2:ok
brace 0-3: the photo in four pieces
brace 4-5: calculated from the pieces
::

From **any four** of the six pieces the whole photo can be calculated again. A tiny example of the idea: you store 5, 3 and their sum 8. If the 3 gets lost, you still know it: 8 minus 5. This is called **erasure coding**, and it needs only half of the space:

::bars Space needed for 1 GB, when any two machines may die
Three copies | 3 GB | 3 | hot
4 pieces + 2 calculated ones | 1.5 GB | 1.5 | good
::

## Old things to a cheap place
::steps The colder, the cheaper, and the slower to get back
Hot | Photos of this month. You get them at once | normal price
Cool | Rarely looked at. You get them at once, but reading costs a fee | half the price
Archive | Must be kept by law. It takes minutes to hours to get them back | a tenth
::

A rule can move files by itself: "after 90 days to cool, after a year to the archive". Say it whenever the sums give you petabytes.

## The official words
| They say | It means |
| **Durability (eleven nines)** | How sure it is that nothing gets lost |
| **Storage class** | Warm and dear, or cold and cheap |
| **Metadata** | The facts about a file, kept in the database |

!! Files go into object storage, the facts about them into the database, and the CDN brings them to the people.
!! The phone uploads directly with a signed link, so my servers never carry the bytes.
!! Large files are sent in parts, so after a break only the missing part is sent again.

?? Why not store photos in the database?
They make it huge: backups, copies and memory all suffer. Object storage is cheaper and made for it.
?? What is a presigned URL?
A link with a signature and an end time that allows exactly one thing, for example uploading this one file within ten minutes.
?? How does the server know that the upload has finished?
The storage sends an event, or the phone tells the server, which then checks it.
?? What is better about pieces and sums, compared with three full copies?
The same safety with half of the space. The price: more calculating when something is broken.
?? A user changes a photo. What happens in the object storage?
Nothing is changed. A new object is written, with a new name, and the row in the database points to it.
