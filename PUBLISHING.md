# Publishing a blog post

A post is one Markdown file in `content/blog/`. You add it in a pull request, check it on the preview link, and merge. Merging to `main` deploys it. No code, no database, no login to a separate tool.

## Write a new post on GitHub (no setup)

1. Open `content/blog/_template.md` on GitHub and copy its text.
2. Go to the `content/blog/` folder, click **Add file** > **Create new file**.
3. Name the file after the post's address: `how-to-price-a-lot.md` becomes `www.inphox.net/blog/how-to-price-a-lot`. Lowercase letters, digits and hyphens only.
4. Paste the template and fill in the part between the two `---` lines:

   | Field | What to put | Rule |
   |---|---|---|
   | `title` | The post's title, shown as the heading and in Google | 30 to 65 characters |
   | `description` | One or two sentences for Google and link previews | 120 to 160 characters |
   | `slug` | The file name without `.md` | must match the file name |
   | `date` | The publish date, `YYYY-MM-DD` | a future date waits until that day's next deploy |
   | `updated` | Optional: the date you last changed a published post | not before `date` |
   | `author` | One id from `content/authors.yml`, for example `christopher-luk` | |
   | `tags` | A list from `content/tags.yml`, for example `[grading, inventory]` | picks the related links at the end |
   | `primaryKeyword` | The one search this post should rank for | should appear in the body |
   | `image` / `imageAlt` | Optional cover picture and what it shows | file must be in `public/blog/<slug>/` |
   | `draft` | `true` while writing | set `false` to publish |

5. Write the post below the second `---` in Markdown: `## Heading` for sections (never a single `#`, the title is the page's only top heading), blank lines between paragraphs, `- item` for lists, `[link text](/inventory)` for links.
6. Pictures: upload them to `public/blog/<slug>/` (**Add file** > **Upload files**), then write `![what the picture shows](/blog/<slug>/picture.jpg)`. Pictures from other websites are not allowed (the site's security policy blocks them).
7. At the bottom, choose **Create a new branch** and **Propose changes**, then **Create pull request**.

## Check it

- The **Website tests** check runs on the pull request. If a post has a problem, the **Blog posts** step fails and says which file and what to fix (open the run, then **Summary**). Warnings (em dashes, semicolons, words like "seamless") do not block, but read them.
- Vercel comments on the pull request with a **preview link**. Open `<preview link>/blog/<slug>`. Drafts show on preview links with a "Draft" label and are never indexed. They never appear on www.inphox.net.

## Publish it

1. In the pull request, edit the file and change `draft: true` to `draft: false`.
2. Merge the pull request. Vercel deploys `main`, and the post is live at `www.inphox.net/blog/<slug>`, in the blog list, the sitemap and the RSS feed (`/blog/rss.xml`).
3. Tell the search engines:
   - Google: in Search Console (property `sc-domain:inphox.net`), paste the post's address into **URL inspection** at the top, then click **Request indexing**.
   - Bing and others: run `npm run indexnow -- https://www.inphox.net/blog/<slug>` from a checkout of the repo (or ask whoever has one).

## Change or take down a post

- **Fix or update:** edit the file in a pull request. For a real change (not a typo), set `updated:` to today's date. Merge.
- **Unpublish:** set `draft: true` and merge. The page disappears from the site, the sitemap and the feed on the next deploy. To remove it for good, delete the file.
- **Change the address:** do not rename a published post's slug. The old address would 404. If you must, add a redirect in `vercel.json` in the same pull request.

## On your own computer (optional)

```sh
npm install
npm run dev          # http://localhost:5173/blog, drafts included
npm run check:blog   # the same checks CI runs
```

Restart `npm run dev` after adding or editing a post file.

## Rules the checks enforce

- The brand is always lowercase: inphox.
- No claims the site does not make, such as "certified erasure" or "certified to NIST" (`content/claims-not-allowed.txt`).
- A published post may not contain a `<!-- TODO ... -->` note. Notes in `<!-- -->` never show on the page, so use them while drafting.
- Raw HTML in a post is shown as plain text, never run. Links may only be `https://`, `mailto:` or site paths.

## Later: an editor in the browser

If writing Markdown on GitHub gets in the way, a git-based editor such as Decap CMS can sit on top of these same files and still open pull requests. It needs a small sign-in (OAuth) service, which is new surface to secure, so it is not part of this setup. Ask before adding it.
