# Rockband

## Living Room Legends

A party band game. One big screen (TV, iPad, laptop) runs the show; every phone is an instrument.

1. Open the site on the big screen and tap **This is the big screen**.
2. Everyone scans the QR code and picks drums, guitar, bass, vocals or crowd.
3. Pick a song and start. Empty instruments play themselves.

### Hosting

It is a static site with no build step. On GitHub Pages: Settings > Pages > Deploy from a branch > `main`, `/ (root)`.
Use an `https://` address, since browsers only allow the singer's microphone there.

To try it locally:

```bash
python3 -m http.server 8000
```

### Files

| File | What it does |
| --- | --- |
| `songs.js` | Songs, lyrics and note charts |
| `net.js` | Phone-to-screen connection (PeerJS, or the live room on claude.ai) |
| `host.js` | Big screen: music, seats, scoring display |
| `phone.js` | Phone: tapping, singing, timing |
| `draw.js` | Stage, band and note highways |
| `main.js` | Start screen and routing |

Phones find the big screen through the public PeerJS service, then talk to it directly.
