# Setting up the live database

Do this once. Until it is done, the live site hides the thumbs up.

1. **Create the project.** On [supabase.com](https://supabase.com/dashboard), make a new project called `portfolio` on the free plan, in the Singapore region. Keep the database password in your password manager.
2. **Create the tables.** From this folder:

   ```sh
   npx supabase@3.8.0 login
   npx supabase@3.8.0 link               # pick the portfolio project
   npx supabase@3.8.0 db push --remote   # shows what it will run, then asks
   ```

   Without `--remote` it only changes the database on your computer. Run it again whenever `supabase/migrations/` has a new file, before the code that needs it goes live.
3. **Copy the settings to Vercel.** In the Vercel project, open Settings, then Environment Variables. Add these three, for **Production only**, so previews never touch real data:

   | Name | Value |
   | --- | --- |
   | `SUPABASE_URL` | The project's URL, like `https://abc.supabase.co` |
   | `SUPABASE_SECRET_KEY` | A secret key (`sb_secret_...`) from the project's API keys page. Not the publishable one. |
   | `CRON_SECRET` | Any long random text, such as the output of `openssl rand -hex 32` |

4. **Deploy again**, because Vercel only reads settings when it deploys.
5. **Check it.** Open `/project`, give a thumbs up, and look for the row in Supabase under Table Editor, `thumbs_up`.

## Good to know

- A count shows on the site from 10 up. Smaller ones are only in Supabase:

  ```sql
  select subject, count(*) from thumbs_up group by subject order by count desc;
  ```

- `/api/daily` runs once a day. It deletes the scrambled addresses used against floods, and keeps the database busy enough that the free plan shouldn't pause it. If Supabase still emails that it paused, press Resume in its dashboard.
- The Go functions run in Singapore too (`regions` in `vercel.json`), next to the database. If one moves, move the other.
- Changing `SUPABASE_SECRET_KEY` is safe. It only resets the hourly limits.
