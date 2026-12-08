# Content release rules
- Capture blog/product changes in a service-only queue rather than browser handlers, so bulk operations are covered.
- GitHub callbacks must verify issuer, audience, repository, production branch and exact workflow identity; recovery workflows may wake jobs but never complete a batch.
- A batch only owns events claimed before its inventory snapshot; atomic claims and completion prevent later events from being reported live by an older run.
- Keep an exact route allowlist and block retired CMS paths before static-file serving, because FTPS preserves older files.
- Render current CMS routes into the deployment and update only the generated sitemap, preserving source content and dates.
- The UI distinguishes saved content from accepted production release; only acceptance callbacks mark events live.
