# ViewLive Media Test

GIFs and videos in a document. The files in `media/` were generated for this test (no third-party content).

## GIF as Markdown image

![Bouncing ball](media/bounce.gif)

## GIF inside a paragraph

Text before ![Small bouncing ball](media/bounce.gif) and text after.

## GIF as HTML image

<img src="media/bounce.gif" alt="Bouncing ball (HTML)" width="120">

## MP4 video with controls

<video src="media/clip.mp4" controls width="320"></video>

## MP4 video, autoplay, muted, loop

<video autoplay muted loop playsinline width="320">
  <source src="media/clip.mp4" type="video/mp4">
</video>

## Video with fallback sources (WebM first, the MP4 plays)

<video controls width="320">
  <source src="media/clip.webm" type="video/webm">
  <source src="media/clip.mp4" type="video/mp4">
  Your browser cannot play this video.
</video>

## Wide video (wider than the paper)

<video src="media/clip.mp4" controls width="2000"></video>

## WebM video: not playable in VS Code

VS Code's built-in browser cannot open WebM files (checked with VS Code 1.148), so this player stays empty. Use MP4 (H.264) or a GIF instead.

<video src="media/clip.webm" controls width="320"></video>
