# Mārgazhi 2026 daily social kit

One folder per day (`day02/`, `day03/`, …), made by:

```sh
node scripts/social/tiruppavai-day.mjs 3        # one day
node scripts/social/tiruppavai-day.mjs 3 30     # a range
```

Each folder holds:

| File | Use |
|---|---|
| `whatsapp-status-{en,ta,kn,hi,te}.png` | WhatsApp image status, 1080×1920, one per language |
| `instagram-post.png` | Instagram feed post, 1080×1350 (4:5) |
| `instagram-story.png` | Instagram story, 1080×1920, with room for a Link sticker |
| `copy.md` | WhatsApp text status and forwardable message in 5 languages, Instagram caption, story link |

## Where the words come from

- Verse lines: the published post (Tamil script plus the post's transliteration
  for English; each language's own script for the others).
- Summary: the day's owner-approved What's New entry, in all five languages.
- Instagram caption also carries the post's own meaning paragraph.
- New wording is limited to the fixed strings in `UI` in the script
  ("Read today's post, free", the app line, the forwarding line). The owner
  reviews those once; after that every day uses them unchanged.

No commentator is named and no source line is added, so the kit follows the
same rules as the posts.

## Platform limits used

- **WhatsApp text status: 700 characters.** Third-party guides agree on this;
  WhatsApp publishes no number. The text shrinks as it gets longer, so the kit
  stays near 400. The script refuses to write a status over 700 (counted in
  UTF-16 units, the stricter count).
  [typecount](https://typecount.com/blog/whatsapp-character-limit),
  [wordcountertool](https://www.wordcountertool.net/character-limits/whatsapp),
  [wordlimit.ai](https://wordlimit.ai/limits/whatsapp)
- **WhatsApp image status:** links typed in the image cannot be tapped, so the
  link goes in the caption. The top ~220 px (name, progress bar) and bottom
  ~330 px (caption, reply box) of the image are kept clear.
- **Instagram hashtags: 5.** Instagram began limiting posts and Reels to 5
  hashtags in December 2025.
  [Business Today](https://www.businesstoday.in/technology/news/story/no-more-hashtag-stuffing-instagram-limits-hashtag-usage-to-just-5-per-reel-and-post-507444-2025-12-19),
  [Social Media Today](https://www.socialmediatoday.com/news/instagrams-implementing-new-limits-on-hashtag-use/808309/)
- **Instagram caption: 2,200 characters.** The script checks it.
- **Instagram story: 1080×1920,** with the top ~250 px and bottom ~340 px
  treated as covered by Instagram's own controls.
  [Shopify](https://www.shopify.com/blog/instagram-story-size),
  [Socialync safe zones](https://www.socialync.io/tools/safe-zones/instagram-stories)
- **Instagram feed: 1080×1350 (4:5).** The profile grid shows a 3:4 crop, so
  text stays away from the side edges.

## Daily routine (about 5 minutes)

1. After 06:30 IST, open `dayNN/copy.md`.
2. WhatsApp Status: post `whatsapp-status-<lang>.png` with the caption line from
   `copy.md`.
3. WhatsApp groups and broadcast lists: paste the message for that language.
4. Instagram: post `instagram-post.png` with the caption; then post
   `instagram-story.png` and add a Link sticker with the day's link.

Instagram feed captions cannot carry links, so the profile's bio link should
point to the series: https://vedantayojana.org/library/margazhi-thingalil-tiruppavai/

`docs/social/margazhi-2026-tiruppavai-posts.md` is the earlier caption draft;
it uses 9 hashtags and a different spelling, so this kit replaces it.
