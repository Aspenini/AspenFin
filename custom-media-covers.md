# Custom Media Covers

This add-on replaces Jellyfin library cards with custom thumbnail images.

## Enable

Paste this after the main AspenFin import:

```css
@import url("https://cdn.jsdelivr.net/gh/Aspenini/AspenFin@master/Theme/assets/add-ons/custom-media-covers-latest-min.css");
```

## Customize

Manual example:

```css
@import url("https://cdn.jsdelivr.net/gh/Aspenini/AspenFin@master/Theme/assets/add-ons/custom-media-covers-latest-min.css");

:root {
  --colorOverlayMoviesCover: rgb(193, 103, 104);
  --urlMoviesCover: url("https://example.com/movies.webp");
}
```

Useful variables:

```css
:root {
  --colorOverlayMoviesCover: rgb(193, 103, 104);
  --colorOverlayTvshowsCover: rgb(140, 149, 43);
  --colorOverlayMusicCover: rgb(11, 93, 72);

  --urlMoviesCover: url("https://example.com/movies.webp");
  --urlTvshowsCover: url("https://example.com/shows.webp");
  --urlMusicCover: url("https://example.com/music.webp");
}
```

Images around `960px x 540px` work best.
