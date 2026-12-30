# Setting up the message form

Messages from `/say-hi` are saved in Supabase and emailed through Resend. Set up [the database](supabase.md) first, and verify `raflynagachi.id` as a domain in Resend.

**Do steps 1 and 2 before the form goes live.** Until then it tells visitors to use LinkedIn.

1. **Add the table** to the live database. It should list `20261230120000_messages.sql`:

   ```sh
   npx supabase@3.8.0 db push --remote
   ```

2. **Add two settings in Vercel**, for **Production only**:

   | Name | Value |
   | --- | --- |
   | `RESEND_API_KEY` | The `portfolio-site` key from Resend, with sending access only |
   | `MESSAGES_TO` | The address at `raflynagachi.id` that forwards to Gmail. Not the Gmail address itself: Gmail replies from the address a message was sent to. |

3. **Deploy**, then send yourself a message from the live site and reply to it.

## Good to know

- An email that fails isn't lost. The message is saved first, and the daily job sends it again.
- A visitor can send 3 messages an hour.
- Messages are deleted after 12 months, which the page promises. If you change that, change both `clean_up` in a new migration and the line in `src/content/ui.js`.
- To delete someone's messages when they ask: `delete from messages where email = '...';`
