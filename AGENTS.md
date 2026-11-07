<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep botanical schemas and context builders in browser-safe scan-schema; require complete AI output but accept older saved scans without inventing missing safety findings.
- Pass consultations via user-scoped session storage and an opaque chat search key, then send validated context with each chat request; diagnostic details must not appear in URLs.
