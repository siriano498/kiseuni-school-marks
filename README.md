# Kiseuni School Marks

## Connect Supabase

1. Create a Supabase project and run `supabase/migrations/20261221150000_school_marks.sql` in the Supabase SQL Editor.
2. In **Authentication → Users**, create the first staff account using email and password. The migration creates its profile as inactive.
3. Activate the first school administrator from the SQL Editor:

   ```sql
   update public.profiles
   set role = 'admin', is_active = true
   where id = (select id from auth.users where email = 'admin@your-school.example');
   ```

4. The administrator can add students in the app. Create teacher accounts in **Authentication → Users**, then activate them:

   ```sql
   update public.profiles
   set role = 'teacher', is_active = true
   where id = (select id from auth.users where email = 'teacher@your-school.example');
   ```

5. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Supabase project's API settings. Use the publishable/anon key only; never put a `service_role` key in this frontend.
6. Add the same two variables to the Vercel project's environment settings and redeploy.

The database migration enables row-level security. Only active staff can access school data; administrators manage student records and approve/revoke class marks. Marks and approvals are scoped to class, academic year, and term. Any saved mark change invalidates that class/year/term approval in the database. Staff accounts must be activated by an administrator before they can use the portal.

When the Supabase variables are absent, the app explicitly runs in local demo mode; demo accounts and local browser storage are not real authentication or shared persistence.
