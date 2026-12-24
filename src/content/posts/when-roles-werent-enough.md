---
title: When roles weren't enough
description: One person in training didn't fit our roles. What we changed, and why I don't think there's a best practice.
date: 2026-12-24
tags: Backend, Database, Permissions
tldr: Someone in training needed one permission, but not the whole role. So we let an admin set a permission for one person, and it wins over their roles.
---

A business keeps changing, and some of it can't be standardized. You see it in all kinds of systems, even internal tools that only employees use. For me, it showed up in permissions. (I've changed a few details from the real system.)

## The person in training

Permissions usually come from roles. Give someone the Finance role and they can see what Finance sees. Update the role, and it changes for everyone who has it.

Then there's the person who is training to join Finance. They already need to open another team's report, but they shouldn't have the Finance role yet.

So we let an admin set a permission on one person. It can give them something their role doesn't, or block something it does. It stays until an admin removes it, even if the role is updated.

To make that work, we added a `user_permissions` table. The permissions in `role_permissions` are copied into it for each person, and every check now reads from there. One flag on each row says whether it was added directly or copied from a role. Another says whether it gives the permission or blocks it. If a direct row and a copied row disagree, the direct one wins.

<figure>
<img src="/blog/when-roles-werent-enough.svg" width="368" height="416" alt="Database diagram. Rows from user_roles and role_permissions are copied into user_permissions with is_direct = false. user_permissions has the columns user_id, permission_id, is_direct (true means set by an admin) and is_granted (false means blocked).">
<figcaption>The tables. An admin's change is a row with is_direct = true.</figcaption>
</figure>

The downside is the copying. When a role changes, we have to update the copied rows for everyone who has it and leave the direct ones alone. If a role loses a permission, we also check whether the person still gets it from another role. In return, there's one place to see what someone can do. I still prefer that to making a new role for one trainee.

## I don't think there's a best practice

A design that's right for one business can be wrong for the next. So I ask what the business needs and what we'd give up to get there, then choose the trade-off that fits.

Tech should support the business. Sometimes it's fair to ask people to change how they work, but keeping the system tidy isn't a good enough reason.
