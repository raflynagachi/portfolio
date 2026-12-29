---
title: Paid, but no table
description: A payment arrived just after the booking expired. How we found it, and why we stopped trusting our own clock.
date: 2026-12-29
tags: Backend, Payments, Webhooks
tldr: A customer paid, but our system had already expired the booking. We made the payment provider the one source of truth, with a limit on how long we'd wait for it.
---

A customer told us she had paid for a table. In our system, she had no booking. (I've changed a few details from the real system.)

## Two clocks

When someone booked, we held the table for a while and waited for the payment. If it didn't come in time, the booking expired and someone else could take the table.

We didn't see the payment happen. The customer paid through a payment provider, and the provider told us afterwards by calling our server, which is called a webhook. Usually that was quick. Sometimes it wasn't.

Say the hold ends at 19:00. She pays at 18:59, and the webhook reaches us at 19:01. The provider says she paid in time. We say the booking expired a minute ago. From where each system stands, both are right.

## Finding it

No single place showed the whole story. I went through our logs, then the payment history on the provider's side, and matched their timestamps with the ones on our own records. Side by side, the order was clear: she paid, we expired the booking, and then the webhook came.

## The other bug

The same race could also end with two reservations for one table. An expired booking gave its table away. When the late payment came in, it overrode the expired booking without checking whether someone else had taken the table. That bug had been there from the beginning.

The staff had to sort it out in person. They offered a refund or another table, and the restaurant gave the customer a treat for the trouble.

## One source of truth

Our system and the provider each had their own idea of whether a booking was paid. We decided the provider's answer was the one that counted.

So before a booking expired, we asked the provider. If it was paid, the customer kept the table. If it was still pending, we gave it a few more minutes and asked again.

We also checked the table whenever a payment came in late. If someone else had it, the booking failed and the customer got a refund.

## When the provider is down

If you trust one source, you need a plan for when it doesn't answer. The provider could be down for a whole day, and we couldn't hold a table that long.

So we kept asking, waited longer between tries, and set a limit. After that, we cancelled the booking and released the table. If the payment turned up later, we made the customer a new booking for the same table, or refunded them if it was gone.
