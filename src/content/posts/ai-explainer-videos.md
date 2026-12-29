---
title: I made about 90 explainer videos with AI agents
description: How I built akasaipintor with Claude and three.js, and why one video got 65k views and another got 195.
date: 2026-12-28
tags: AI agents, Claude, three.js
tldr: I built an explainer channel with seven Claude Code agents. Making videos got easy, but picking topics people care about didn't.
---

My most watched video on TikTok has 65,000 views. It's a 3D race from Jakarta to Bandung: the Whoosh high-speed train against a helicopter, a bus, a cheetah and a few others. A few days later I posted one about how WiFi works, and it got 195.

I made both the same way, for [akasaipintor](https://www.tiktok.com/@akasaipintor), an Indonesian explainer channel I started in November. Claude writes the scripts and the code. I choose the direction, look at the results and reject a lot of them.

<figure>
<img src="/blog/ai-explainer-videos-covers.jpg" width="1620" height="960" alt="Covers for the N250, Whoosh and WiFi episodes">
<figcaption>N250 (51k views), Whoosh (65k), WiFi (195)</figcaption>
</figure>

## How it works

I have seven Claude Code agents, each with one job: producer, strategist, scriptwriter, illustrator, voice, video and compliance. They pass files to each other. The strategist writes a brief, the scriptwriter turns it into a script, and so on. If a session dies I can start a new one, because everything is in the episode's folder.

The 3D is all three.js. I give the engine a scene and a time and it draws that frame, so when something looks wrong I can fix one scene and leave the rest alone. Gemini reads the script, Whisper finds when each line is spoken, and the animation follows that.

It's good at trains and planes. It's terrible at birds. I have a finished video about swiftlet nests that I never posted, because after eight redesigns the bird still looked bad.

The compliance agent turned out to be more useful than I'd have guessed. For the video on the N250, a plane built in Bandung in the 90s, our source said it was "described as" the first of its kind. The script said that once, then started stating it as plain fact. The agent sent it back before we recorded the voice.

<figure>
<img src="/blog/ai-explainer-videos-frames.jpg" width="1440" height="640" alt="Four frames from the N250 episode">
<figcaption>From the N250 episode</figcaption>
</figure>

## What got views

The N250 and Whoosh videos both take a machine Indonesians are proud of and question something people say about it. Is it really the first in the world? Is it really the fastest? People argued in the comments of one and shared the other. It's only two videos, so maybe I'm reading too much into it.

The N250 one is my favourite. It has fewer views than the race, but it got the most comments, and more people watched it to the end.

Finishing the video mattered less than I expected. Only 2.7% of viewers watched the Whoosh race to the end. My video about the Ampera Bridge got 14% and stopped at around 4,000 views.

I also paid Rp68,000 to promote a video about rendang. Views went from 3,800 to 63,000, average watch time fell from 29 seconds to 10, and I got 12 followers. I wouldn't do it again.

## The 40 videos I haven't posted

After each video, the strategist agent writes down what we learned, and the agents read those notes next time. After the WiFi one, the note said to stop making "how X works" videos.

Two weeks later I started a batch of tech explainers. DNS, password hashing, JPEG, that kind of thing. By then I could build several at once, so by 23 December I had 40 of them. The next day I wrote a new rule for picking topics, and most of those 40 would fail it.

They're still in a folder. Maybe they'd do fine, I don't know. But I should have posted three and looked at the numbers before making the other 37.
