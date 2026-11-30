# CAMPUSTA
Campus maintenance app: React/Vite frontend talking directly to Supabase. Sign-in uses sample accounts whose passwords are stored as bcrypt hashes inside Supabase.

## Supabase setup
In your Supabase project open **SQL Editor** and run these files, in order:

1. `supabase/schema.sql` — CAMPUSTA tables plus the two state functions the app calls.
2. `supabase/seed-users.sql` — the fictional accounts (id, name, role, email).
3. `supabase/auth.sql` — the `campusta_credentials` table, the `campusta_sign_in()` function, and the demo passwords.
4. `supabase/registration.sql` — self-registration: the `@uspf.edu.ph` email rule, the verification-code table, and the `campusta_register_start()` / `campusta_register()` functions.

Step 3 installs the `pgcrypto` extension it needs for bcrypt. It should finish with a small result table (`campusta_sign_in`, `p_email text, p_password text`, `credential_rows = 11`, `anon_can_execute = true`). If you instead get `Could not find the function public.campusta_sign_in(p_email, p_password) in the schema cache`, the file did not complete — scroll the SQL Editor output for the first red error, fix it, and run the whole file again.

Then copy your **Project URL** and **publishable (anon) key** (Project Settings → API) into `.env`:

```
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable key>
```

Both values are public and are sent to the browser by Vite. Never put the secret/service_role key here — the app does not use it.

Add the deployed site URL too. Location QR codes encode it, so a QR generated while running on `127.0.0.1` still opens on a phone:

```
VITE_APP_URL=https://campusta2.vercel.app
```

Leave it out and QR links fall back to `window.location.origin`, which on localhost produces a link no phone can open. When the app is served from a real host, that host is used regardless.

Optional: load the sample walkthrough tickets, locations and categories with `npm run db:seed`. The running app never creates sample records on its own.

## Sign-in credentials
Every sample account uses the password **`Campusta2026!`**. Change it in `supabase/auth.sql` (one literal), re-run that file, and the hashes are regenerated.

| Role | Email | Name |
| --- | --- | --- |
| Student | `maria.santos@campusta.demo` | Maria Santos |
| Student | `kyle.navarro@campusta.demo` | Kyle Navarro |
| Student | `ana.villamor@campusta.demo` | Ana Villamor |
| Faculty | `daniel.reyes@campusta.demo` | Daniel Reyes |
| Faculty | `grace.lim@campusta.demo` | Grace Lim |
| Service Personnel | `joel.marquez@campusta.demo` | Joel Marquez |
| Service Personnel | `ramon.delacruz@campusta.demo` | Ramon dela Cruz |
| Service Personnel | `berto.sanchez@campusta.demo` | Berto Sanchez |
| Service Personnel | `niko.aguilar@campusta.demo` | Niko Aguilar |
| Service Personnel | `lito.bautista@campusta.demo` | Lito Bautista |
| Administrator | `alyssa.cordero@campusta.demo` | Alyssa Cordero |

## Registration and EmailJS
Anyone with a **`@uspf.edu.ph`** address can create an account from `/register`. The domain rule is enforced in Postgres (`campusta_is_uspf_email`), so it cannot be bypassed from the browser, and the code is required before any account row exists.

1. Sign up at [emailjs.com](https://www.emailjs.com/) (free: 200 emails/month, 2 templates).
2. **Email Services → Add New Service → Gmail → Connect account** with `hanzhmagbal@gmail.com`. Connecting uses Gmail's own sign-in screen; nothing is entered here, and no app password is stored in this project. If you prefer SMTP, add a SMTP service instead and put the Gmail app password into the EmailJS dashboard — never into `.env` or chat.
3. **Email Templates → New template**. Set **To Email** to `{{to_email}}` and Subject to `Your CAMPUSTA verification code`. In the template body switch to the HTML view (`<>`) and paste the contents of [`emailjs/verification-code.html`](emailjs/verification-code.html). It uses the same three variables the app sends: `{{to_name}}`, `{{passcode}}` and `{{expires_in}}`.
4. Copy the **Service ID**, **Template ID** and **Public Key** into `.env`:
   ```
   VITE_EMAILJS_SERVICE_ID=service_xxxxxxx
   VITE_EMAILJS_TEMPLATE_ID=template_xxxxxxx
   VITE_EMAILJS_PUBLIC_KEY=xxxxxxxxxxxxxxxx
   ```
   These three values are public browser identifiers, like the Supabase publishable key — they are not secrets.
5. Restart `npm run dev`, open `/register`, and use a real `@uspf.edu.ph` inbox to receive the code.

Caveat: this app has no server of its own, so the code is generated in Postgres and handed back to the browser to be emailed. Someone who calls the RPC directly with the publishable key could read a code without the inbox; the limit is one code per address per minute and five attempts per code. That is acceptable for a prototype with sample data, not for real accounts.

## Run locally
1. Node.js 20.6+ (the seed script uses `--env-file`).
2. `npm ci`.
3. `npm run dev` serves the app on `127.0.0.1:5173`. There is no API process.

## How data is stored
Each entity has its own Supabase table; `campusta_settings` holds preferences, the ticket counter and a revision. The browser reads the whole state through `campusta_load_state()`, applies the workflow in JavaScript, then writes it back through `campusta_save_state()`. That function runs in one Postgres transaction (delete/reinsert per table) and rejects the save if another reviewer wrote in between, so stale saves fail and the UI asks the reviewer to refresh.

The state functions are `security definer` and callable with the publishable key; tables themselves are not exposed to it, and RLS stays enabled.

If any save fails with `DELETE requires a WHERE clause`, Supabase is still running an older copy of `campusta_save_state()` — the version whose deletes had no `WHERE`. Run [`supabase/fix-save-state.sql`](supabase/fix-save-state.sql) in the SQL Editor; it replaces only that function and bumps nothing else. Passwords never leave the database: `campusta_sign_in()` compares the submitted password against a bcrypt hash in `campusta_credentials`, and the browser only receives the matching user record.

That function is the only gate on sign-in, so anyone holding the publishable key could call it with guessed passwords — this is a fictional prototype dataset, not a system for real credentials or records.

Self-registration follows the same pattern: `campusta_register_start()` checks the `@uspf.edu.ph` domain and issues a hashed 6-digit code (10 minute expiry, one request per minute per address), and `campusta_register()` checks that code before it inserts the user and their bcrypt password hash. Accounts created this way are normal `campusta_users` rows, so they appear in the admin directory and survive later saves.

Camera QR scanning needs a secure context and camera permission; manual location entry always works.

`npm run build` builds the frontend and `npm test` runs the workflow and QR tests.
