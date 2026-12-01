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
- Keep garden plants and reminder settings user-scoped under RLS; link scans only when owned by the same user to prevent cross-account access.
- Compute in-app reminder slots in device-local time with persistent daily completion keys; do not imply background push delivery without a messaging service.
- Unavailable scan analysis returns a typed unavailable result without saving fabricated findings; the fallback is a separate manually selected reference guide, never a ScanResult.
- Construct the direct AI provider inside authenticated handlers with the server-only owner secret; never fall back to gateway billing or expose provider error bodies to visitors.
- Keep the ambient audio player in the shared header, start only on user interaction, and persist volume rather than playback so navigation stays continuous without surprise autoplay.
