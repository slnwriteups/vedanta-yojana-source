# Mārgazhi 2026 daily social kit (English and Kannada)

One folder per day (`day02/` … `day30/`), made by:

```sh
node scripts/social/tiruppavai-day.mjs 2 30     # or one day: ... 5
```

Each folder holds:

| File | Use |
|---|---|
| `image.png` / `image-kn.png` | One 1080×1350 (4:5) image per language for WhatsApp Status, WhatsApp messages, the Instagram feed and the Instagram story |
| `copy.md` / `copy-kn.md` | WhatsApp status caption and text status, forwardable WhatsApp message, Instagram caption, story link |

The image carries the full Pāsuram, then a short commentary box: the day's
summary and a gold hook line, a question the post answers, to send readers to
the full post in the app or on the website. Day 30 says "Read the final post"
("ಕೊನೆಯ ಬರಹವನ್ನು" in Kannada).

## Where the words come from

- Pāsuram and its meaning: the published post; for Kannada, its published
  Kannada translation (the Pāsuram in Kannada script).
- Summary: the day's owner-approved What's New entry, in English or Kannada.
- Hook line: `hooks.json`, one per day, drawn from a point the post itself
  explains; approved by the owner on 17 December 2026. Edit a hook there and
  rerun the script for that day. Kannada hooks are in `hooks.kn.json`,
  translated from the approved English using each post's own Kannada wording
  and the Kannada glossary.
- Fixed lines ("Read today's post") were approved by the owner
  on 17 December 2026. The owner removed the forwarding line from the
  WhatsApp message and the sharing line from the Instagram caption that day.
- Never add a line asking readers to forward or share (in any language).
  The generator refuses to write one.
- Owner direction, 22 December 2026: no App Store, Play Store or GitHub
  download links in any kit text, in any language. Use only the day's own
  vedantayojana.org link: it opens in the app when a supporting version is
  installed (iPhone 1.3.4 or later, Android 1.3.0 build 20 or later) and on
  the website otherwise. The WhatsApp message ends at the day's link. The
  generator stops with an error if the status, caption, message or
  Instagram caption contains apps.apple.com, play.google.com or github.com.

No commentator is named and no source line is added.

## Platform limits used

- **WhatsApp text status: 700 characters.** Third-party guides agree on this;
  WhatsApp publishes no number. The text shrinks as it gets longer, so the kit
  stays between about 350 and 450. The script refuses to write a status over 700 (counted in
  UTF-16 units, the stricter count).
  [typecount](https://typecount.com/blog/whatsapp-character-limit),
  [wordcountertool](https://www.wordcountertool.net/character-limits/whatsapp),
  [wordlimit.ai](https://wordlimit.ai/limits/whatsapp)
- **WhatsApp image status:** links typed in the image cannot be tapped, so the
  link goes in the caption. A 4:5 image sits in the middle of the screen,
  clear of WhatsApp's name bar and caption.
- **Instagram hashtags: 5.** Instagram began limiting posts and Reels to 5
  hashtags in December 2025.
  [Business Today](https://www.businesstoday.in/technology/news/story/no-more-hashtag-stuffing-instagram-limits-hashtag-usage-to-just-5-per-reel-and-post-507444-2025-12-19),
  [Social Media Today](https://www.socialmediatoday.com/news/instagrams-implementing-new-limits-on-hashtag-use/808309/)
- **Instagram caption: 2,200 characters.** The script checks it.
- **Instagram story: 1080×1920.** The 4:5 image is shared onto the story,
  leaving room below it for the Link sticker; the top ~250 px and bottom
  ~340 px are covered by Instagram's own controls.
  [Shopify](https://www.shopify.com/blog/instagram-story-size),
  [Socialync safe zones](https://www.socialync.io/tools/safe-zones/instagram-stories)
- **Instagram feed: 1080×1350 (4:5).** The profile grid shows a 3:4 crop, so
  text stays away from the side edges.

## Daily routine (about 5 minutes)

1. After 06:30 IST, open `dayNN/copy.md` and save `dayNN/image.png` to your phone.
2. WhatsApp Status: post the image with the caption line.
3. WhatsApp groups and broadcast lists: send the image, then the message.
4. Instagram: post the image with the caption; share it to your story and add a
   Link sticker with the day's link.

Instagram feed captions cannot carry links, so the profile's bio link should
point to the series: https://vedantayojana.org/library/margazhi-thingalil-tiruppavai/

The text never shrinks below a readable size: each line of the Pāsuram stays
on one line down to 34 px, and longer lines wrap with space between verse
lines. The script stops with an error if any text overflows, a font fails to
load, a limit is exceeded or a link points to another day.
