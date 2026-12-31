---
title: Coding from my phone on a private VPS
description: How I run Claude Code on a small cloud server and reach it from my phone, without opening it to the internet.
date: 2026-12-31
tags: VPS, Tailscale, Claude Code
tldr: I rent a small cloud server and run Claude Code on it, so I can code from my phone. Only my own devices can reach the coding side. The public can only reach an app I host there, and only through Cloudflare.
---

I wanted to code from anywhere without keeping my laptop open at home. A server in the cloud is always on, so I put the coding agent there.

I also didn't want a server that every stranger on the internet can poke at. So I set one rule: nothing about the coding side is public.

## How I get in

The server is a VPS, a computer I rent in a data center. It's on Tailscale, a private network between my devices. Think of it as a hallway only my laptop, phone and server can walk into.

From the laptop I log in with SSH, using a key file instead of a password. From the phone I use T3 Code, which has two parts. One runs on the server next to Claude Code, and the app on my phone connects to it. T3 Code has no AI of its own. It controls Claude Code, and Claude Code writes the code.

<figure>
<img src="/blog/coding-from-my-phone-private.svg" width="368" height="442" alt="Diagram of the private side. The laptop, with an SSH key, and the phone, with the T3 Code app, both go through Tailscale to the VPS. There, the laptop reaches tmux and the phone reaches T3 Code. tmux runs T3 Code, and T3 Code controls Claude Code. All three run as a limited user with no admin rights.">
<figcaption>The coding side. The only way in is through Tailscale.</figcaption>
</figure>

On the server, T3 Code runs inside tmux, which keeps my work going after I close the terminal or the Wi-Fi drops. It doesn't make anything safer.

## What everyone else can reach

I also host an app on the same server, and that one is public. (This blog isn't on it.)

Visitors talk to Cloudflare, which hides the real address of my server. Cloudflare passes the request on to port 443, and the firewall only lets Cloudflare in. Then Caddy, the web server, hands it to my app. The app listens on `127.0.0.1`, which means only programs on the same server can reach it directly.

<figure>
<img src="/blog/coding-from-my-phone-public.svg" width="368" height="416" alt="Diagram of the public side. Visitors go through Cloudflare, which hides the server's address, then through the firewall on port 443 to Caddy, which passes the request to the app on 127.0.0.1. Bots trying port 22 are blocked at the firewall.">
<figcaption>The public side. Visitors get through, bots looking for SSH don't.</figcaption>
</figure>

Bots scan every server for open SSH. Mine is closed to the public, so they hit the firewall and stop.

## Four rules I followed

1. Test each step before the next one. I only closed public SSH after I had logged in over Tailscale and it worked. Otherwise you can lock yourself out.
2. Give the AI its own user. Mine has no admin rights, so a mistake there can't take over the whole server.
3. Don't publish app ports. Docker can skip the firewall for ports it publishes, so I bind apps to `127.0.0.1` and let Caddy be the only way in.
4. Treat pairing links like passwords. The link or QR code that connects my phone to T3 Code lets someone control Claude Code as that limited user. Don't paste it anywhere.

## What's still rough

T3 Code is a young project, so expect bugs. My server is small, so I don't run an AI model on it. Claude Code only calls an online API, which is fine. My provider also has no snapshots, so I keep my own copy of the config files.

I left my real IPs, names and links out of this post, and you should do the same. But the setup doesn't rely on them being secret. What protects it is the private network, key-only login and a limited user.
