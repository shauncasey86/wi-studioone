import { getSiteData } from "@/lib/site-data";
import { saveContent } from "@/lib/admin/actions";
import { resetContentSection } from "@/lib/admin/reset";
import { requireCapability } from "@/lib/session";
import { CONTENT_GROUPS, getPath } from "@/lib/admin/content-fields";
import RichField from "@/components/admin/RichField";
import ImageField from "@/components/admin/ImageField";
import PageHeader from "@/components/admin/PageHeader";
import { SubmitButton, SaveStatus } from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

export default async function ContentPage() {
  await requireCapability("content");
  const { content } = await getSiteData();

  const valueOf = (path: string, kind: string): string => {
    const v = getPath(content, path);
    if (kind === "lines") return Array.isArray(v) ? v.join("\n") : "";
    return v == null ? "" : String(v);
  };

  return (
    <>
      <PageHeader
        eyebrow="Content"
        title={
          <>
            The <em>copy.</em>
          </>
        }
        lede="Every word the public site renders, by section. Open a section to edit it; saving updates the live site immediately."
      />

      <nav className="admin-jump" aria-label="Jump to a content section">
        {CONTENT_GROUPS.map((group) => (
          <a key={group.key} href={`#content-${group.key}`}>
            {group.title}
          </a>
        ))}
      </nav>

      <form action={saveContent}>
        {CONTENT_GROUPS.map((group, i) => (
          <details
            key={group.key}
            id={`content-${group.key}`}
            className="admin-section"
            name="content-accordion"
            open={i === 0}
          >
            <summary>
              <span className="admin-section-title">{group.title}</span>
              <span className="admin-section-count">
                {group.fields.length}{" "}
                {group.fields.length === 1 ? "field" : "fields"}
              </span>
            </summary>
            <div className="admin-section-body">
              {group.fields.map((f) => {
                const val = valueOf(f.path, f.kind);
                return (
                  <div key={f.path}>
                    <label htmlFor={f.path}>{f.label}</label>
                    {f.kind === "rich" ? (
                      <RichField id={f.path} name={f.path} defaultValue={val} />
                    ) : f.kind === "image" ? (
                      <ImageField
                        id={f.path}
                        name={f.path}
                        defaultValue={val}
                      />
                    ) : f.kind === "textarea" || f.kind === "lines" ? (
                      <textarea
                        id={f.path}
                        name={f.path}
                        defaultValue={val}
                        rows={f.kind === "lines" ? 4 : 2}
                      />
                    ) : (
                      <input
                        id={f.path}
                        name={f.path}
                        type="text"
                        defaultValue={val}
                      />
                    )}
                  </div>
                );
              })}
              <div className="ops">
                <SubmitButton
                  className="ghost"
                  formAction={resetContentSection.bind(null, group.key)}
                  confirm={`Reset “${group.title}” to its default copy? This overwrites the current text.`}
                >
                  Reset this section to defaults
                </SubmitButton>
              </div>
            </div>
          </details>
        ))}
        <div className="row admin-savebar">
          <SubmitButton className="btn" pendingLabel="Saving…">
            Save content
          </SubmitButton>
          <SaveStatus />
        </div>
      </form>
    </>
  );
}
