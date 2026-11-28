# Publication and refresh

Primary delivery is the genuine Desktop-created `AeroInsightBI.pbip` plus its semantic-model and report folders. Source publication to GitHub is authorized. Power BI Service publication and public Publish to web remain separate approval-gated steps.

Official references checked 2026-11-28:
- https://learn.microsoft.com/en-us/power-bi/developer/projects/projects-overview
- https://learn.microsoft.com/en-us/power-bi/developer/projects/projects-report
- https://learn.microsoft.com/en-us/power-bi/collaborate-share/service-publish-to-web

Public Publish to web exposes underlying model detail to anyone without authentication, even when a visual only shows aggregates. Before approving it, inspect the finished model for private paths, credentials, unexpected tables and any nonpublic content. Official government provenance alone does not replace that review.

Microsoft documents a Power BI license requirement for My Workspace, Pro/PPU for other workspaces, appropriate edit/reshare rights, and an administrator-enabled Publish to web tenant setting. Actual account license, workspace write permissions, tenant setting and service size eligibility must be inspected; a connected plugin alone proves none of them. No tenant security settings should be changed to enable a portfolio demo.

Import refresh from a local folder in the Service normally requires an appropriately configured gateway or a supported cloud source. Desktop refresh does not prove scheduled Service refresh. Measure final cache/file size before choosing workspace/capacity. Keep PBIX and large raw data outside ordinary Git; no Git LFS is configured. No public report URL is supplied unless deployment and access have been verified.
