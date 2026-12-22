# ASCII wallpaper maker

Turn any picture into a wallpaper drawn entirely from text characters, still or moving, for your phone or laptop.

### [Open the app](https://zade-afk.github.io/ascii-wallpaper/)

![One picture of a moonlit sea in four looks: digital rain, campfire, raindrops and its own colours](docs/looks.webp)

It is free, there is no account, and your pictures never leave your device.

## What it can do

- 15 ready looks, such as digital rain, snowfall, campfire and neon glitch
- 11 kinds of movement, and each one repeats without a jump
- 7 character sets, including Katakana and your own words
- 18 colour sets, your own colours, or colours matched to your photo
- **Surprise me** picks a movement, characters and colours that go well together
- **Keep this look** saves your own looks, and **Copy link** sends one to a friend
- The picture can move out from behind the clock, and its edge fades out softly
- One tap makes the matching wallpaper for your other device
- Saves an MP4 video or a PNG picture at the exact size of your screen, up to 4K

## Install it as an app

You can use it in the browser. You can also install it, and then it opens like any other app and works without internet.

- **Windows, Mac and Linux, in Chrome or Edge:** open the app and click **Install app** at the top. The install icon in the address bar does the same.
- **Android, in Chrome:** open the app and tap **Install**, or open the Chrome menu and tap **Add to Home screen**. It then shows up in the share menu too, so you can send it a photo from your gallery.
- **iPhone and iPad, in Safari:** tap **Share**, then **Add to Home Screen**.
- **Mac, in Safari:** open the **File** menu, then **Add to Dock**.

There is no .exe or .apk file. The browser installs the web page itself as an app, so one link works on every device and it keeps itself up to date.

## Set it as your wallpaper

A still picture works on every device, so it is the easiest one to start with.

| Device | Still picture | Moving video |
| --- | --- | --- |
| Windows | Right-click the file, then **Set as desktop background** | Add the file to the free [Lively Wallpaper](https://github.com/lively-community/lively) app |
| Mac | **System Settings**, then **Wallpaper** | Needs a separate app that plays videos as wallpaper |
| Samsung | In Gallery, tap the three dots, then **Set as wallpaper** | The same, then choose **Lock screen** |
| Other Android | In your gallery app, choose **Set as wallpaper** | Needs a separate app that plays videos as wallpaper |
| iPhone | In Photos, tap **Share**, then **Use as Wallpaper** | Needs a separate app that plays videos as wallpaper |

If you make a wallpaper on your laptop for your phone, send it as a file, because chat apps shrink pictures and videos.

## Privacy

All the work happens on your device. Pictures are not uploaded, and the page's security rules stop it from connecting to anything that could receive them.

Your settings and your last photo are kept in your browser, so they are there the next time you open the app. **Back to sample** removes the photo. The looks you keep are stored in your browser too.

A link from **Copy link** holds only the look, which is the movement, the characters, the colours and the sliders. If the look uses your own words, the words are in the link too, so anyone who has the link can read them. Your photo is never in it.

Two things load from other sites: the fonts from Google Fonts, and the library that builds the video file from jsDelivr. Like any website, they can see that a visitor asked for a file, but they never get your pictures.

## Run it on your own computer

Download the code and open `index.html`. There is nothing to install or build.

Installing and working offline need a web address, so to try those, run this in the folder and open http://localhost:8000

```
python -m http.server
```

To put your own copy online, fork this repo, open **Settings**, then **Pages**, and choose the **main** branch. Then change the address after `SITE` in `app.js`, so that **Copy link** points to your copy.

## How it works

1. The picture is split into a grid with one cell for each character, and every cell is measured in six spots.
2. For each cell the app picks the character whose shape fits those six spots best, so edges stay clear. Katakana, binary and your own words show light and dark through colour instead.
3. A movement changes how bright each cell is, where it comes from or which character it shows. Everything turns a whole number of times in one loop, so the last frame runs straight into the first.
4. The graphics chip draws the characters, and the browser's own video encoder makes the MP4.

| File | What it does |
| --- | --- |
| `index.html` | The page |
| `style.css` | How the page looks |
| `app.js` | Everything the app does |
| `sw.js` | Keeps a copy on your device, so it works without internet |
| `manifest.webmanifest` | Tells the browser how to install it |

Videos need an up to date Chrome, Edge or Safari. Pictures work in any modern browser.

## Thanks

Videos are packed by [mp4-muxer](https://github.com/Vanilagy/mp4-muxer). The fonts are JetBrains Mono, M PLUS 1 Code and Hanken Grotesk.

## Licence

[MIT](LICENSE)
