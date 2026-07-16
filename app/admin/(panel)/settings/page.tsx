import { getSiteData } from "@/lib/site-data";
import { saveSettings, cleanupUnusedMedia } from "@/lib/admin/actions";
import { requireCapability } from "@/lib/session";
import { TOGGLEABLE_SECTIONS, isSectionHidden } from "@/lib/admin/sections";
import { findUnusedMedia } from "@/lib/admin/media";
import { activeBackend } from "@/lib/storage";
import PageHeader from "@/components/admin/PageHeader";
import { SubmitButton, SaveStatus } from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await requireCapability("settings");
  const { settings, bacs, contact, map } = await getSiteData();
  const unusedMedia = await findUnusedMedia();
  const store =
    activeBackend() === "r2" ? "Cloudflare R2" : "the upload volume";

  return (
    <>
      <PageHeader
        eyebrow="Configuration"
        title={
          <>
            The <em>details.</em>
          </>
        }
        lede="Payment details, door code, map pin, contact and alert recipients."
      />

      <form action={saveSettings}>
        <fieldset>
          <legend>BACS (bank transfer)</legend>
          <label htmlFor="bacs.accountName">Account name</label>
          <input
            id="bacs.accountName"
            name="bacs.accountName"
            type="text"
            defaultValue={bacs.accountName}
          />
          <label htmlFor="bacs.sortCode">Sort code</label>
          <input
            id="bacs.sortCode"
            name="bacs.sortCode"
            type="text"
            defaultValue={bacs.sortCode}
          />
          <label htmlFor="bacs.accountNo">Account no.</label>
          <input
            id="bacs.accountNo"
            name="bacs.accountNo"
            type="text"
            defaultValue={bacs.accountNo}
          />
          <label htmlFor="bacs.referencePrefix">Reference prefix</label>
          <input
            id="bacs.referencePrefix"
            name="bacs.referencePrefix"
            type="text"
            defaultValue={bacs.referencePrefix}
          />
          <label className="row stack-sm">
            <input
              name="bacs.demo"
              type="checkbox"
              defaultChecked={bacs.demo}
            />
            <span>
              Show “Demo details” flag (clear once real details are entered)
            </span>
          </label>
        </fieldset>

        <fieldset>
          <legend>Door code &amp; alerts</legend>
          <label htmlFor="doorCode">Current door code</label>
          <input
            id="doorCode"
            name="doorCode"
            type="text"
            defaultValue={settings.doorCode}
          />
          <label htmlFor="doorCodeNote">Door code note</label>
          <input
            id="doorCodeNote"
            name="doorCodeNote"
            type="text"
            defaultValue={settings.doorCodeNote ?? ""}
          />
          <label htmlFor="fromEmail">From email</label>
          <input
            id="fromEmail"
            name="fromEmail"
            type="email"
            defaultValue={settings.fromEmail}
          />
          <label htmlFor="studioEmails">
            Studio alert recipients (comma or newline separated)
          </label>
          <textarea
            id="studioEmails"
            name="studioEmails"
            rows={2}
            defaultValue={settings.studioEmails.join("\n")}
          />
          <p className="hint">
            The door code is never shown publicly or in the studio alert.
          </p>
        </fieldset>

        <fieldset>
          <legend>Contact</legend>
          <label htmlFor="contact.email">Email</label>
          <input
            id="contact.email"
            name="contact.email"
            type="text"
            defaultValue={contact.email}
          />
          <label htmlFor="contact.phone">Phone</label>
          <input
            id="contact.phone"
            name="contact.phone"
            type="text"
            defaultValue={contact.phone}
          />
          <label htmlFor="contact.replies">Replies line</label>
          <input
            id="contact.replies"
            name="contact.replies"
            type="text"
            defaultValue={contact.replies}
          />
        </fieldset>

        <fieldset>
          <legend>Map pin</legend>
          <div className="row">
            <div className="grow-1">
              <label htmlFor="map.lat">Latitude</label>
              <input
                id="map.lat"
                name="map.lat"
                type="text"
                defaultValue={String(map.lat)}
              />
            </div>
            <div className="grow-1">
              <label htmlFor="map.lng">Longitude</label>
              <input
                id="map.lng"
                name="map.lng"
                type="text"
                defaultValue={String(map.lng)}
              />
            </div>
            <div style={{ width: 90 }}>
              <label htmlFor="map.zoom">Zoom</label>
              <input
                id="map.zoom"
                name="map.zoom"
                type="text"
                defaultValue={String(map.zoom)}
              />
            </div>
          </div>
          <label htmlFor="map.tagLabel">Tag label</label>
          <input
            id="map.tagLabel"
            name="map.tagLabel"
            type="text"
            defaultValue={map.tagLabel}
          />
          <label htmlFor="map.coordsText">Coords text</label>
          <input
            id="map.coordsText"
            name="map.coordsText"
            type="text"
            defaultValue={map.coordsText}
          />
          <label htmlFor="map.openMapsUrl">Open-in-maps URL</label>
          <input
            id="map.openMapsUrl"
            name="map.openMapsUrl"
            type="text"
            defaultValue={map.openMapsUrl}
          />
          <label htmlFor="map.embedSrc">OSM embed src</label>
          <textarea
            id="map.embedSrc"
            name="map.embedSrc"
            rows={2}
            defaultValue={map.embedSrc}
          />
        </fieldset>

        <fieldset>
          <legend>Front-page sections</legend>
          <p className="hint">
            Turn a section off to park it — the content is kept and the
            navigation updates to match. Parked sections are ideas you can bring
            back any time.
          </p>
          <ul className="admin-caplist admin-caplist--wide">
            {TOGGLEABLE_SECTIONS.map((sec) => (
              <li key={sec.key}>
                <label className="admin-caplist-item">
                  <input
                    type="checkbox"
                    name={`show.${sec.key}`}
                    defaultChecked={
                      !isSectionHidden(settings.sectionsHidden, sec.key)
                    }
                  />
                  <span>
                    <span className="admin-caplist-label">{sec.label}</span>
                    <span className="admin-caplist-blurb">{sec.blurb}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>

        <div className="row">
          <SubmitButton className="btn" pendingLabel="Saving…">
            Save settings
          </SubmitButton>
          <SaveStatus />
        </div>
      </form>

      <section aria-labelledby="media-h">
        <h2 id="media-h">Stored images</h2>
        <div className="admin-panel">
          <p className="admin-lede">
            Removing or replacing an image clears it from the site but leaves
            the file in storage ({store}).{" "}
            {unusedMedia.length > 0
              ? `${unusedMedia.length} uploaded image${
                  unusedMedia.length === 1 ? " is" : "s are"
                } no longer used anywhere — delete to reclaim the space.`
              : "Every uploaded image is currently in use."}
          </p>
          {unusedMedia.length > 0 && (
            <form action={cleanupUnusedMedia}>
              <SubmitButton
                className="ghost"
                pendingLabel="Deleting…"
                confirm={`Permanently delete ${unusedMedia.length} unused image${
                  unusedMedia.length === 1 ? "" : "s"
                } from storage? This cannot be undone. Images still used on the site are never touched.`}
              >
                Delete {unusedMedia.length} unused image
                {unusedMedia.length === 1 ? "" : "s"}
              </SubmitButton>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
