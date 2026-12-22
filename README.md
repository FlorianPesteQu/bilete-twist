# Bilete Twist

Starter project for a shared online ticket draw using Cloudflare Pages + D1.

## What it does
- Admin creates a draw and chooses the total number of tickets and winning tickets.
- Participants join using a room code and their name.
- Each participant receives one hidden ticket.
- The admin reveals all results at once.
- Participants see their own result; the public room state shows all results after reveal.

## Important setup
This project needs a Cloudflare Pages project with a D1 database binding named `DB`.

1. Create a Cloudflare account and a Pages project.
2. Upload/deploy this project to Pages (or connect a Git repository).
3. Create a D1 database named `bilete-twist-db`.
4. In Pages > Settings > Functions > D1 database bindings, bind it as `DB`.
5. Run `schema.sql` against the D1 database.
6. In Pages > Settings > Variables and Secrets, add a secret named `ADMIN_PASSWORD`.
7. Set a strong admin password. Do not share it with participants.
8. Redeploy after adding the binding and secret.

The site URL will be assigned by Cloudflare, for example:
`https://bilete-twist.pages.dev`

## Admin use
Open the site, choose "Administrator", enter `ADMIN_PASSWORD`, and create a draw.
The site gives you a room code. Share that code and the site URL with participants.

## Limitations / sensible safeguards
- This is a starter implementation, not a high-security ticketing platform.
- Room codes are random, but anyone with a room code can join until the draw is revealed.
- Admin password is stored as a Cloudflare secret, not in browser code.
- Participants' names and draw results are stored in your D1 database.
- Do not use this for payments, gambling, or sensitive personal information.
