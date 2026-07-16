-- Remove the "Built for the room, not the brief" slogan from the live footer.
-- Rebuild footer.bottom without that line (order preserved), only when it's
-- still present — so an owner who has edited the footer bottom lines is left
-- untouched. Content lives in the SiteSettings.content JSONB document.
UPDATE "SiteSettings" s
SET content = jsonb_set(
  s.content,
  '{footer,bottom}',
  (
    SELECT COALESCE(jsonb_agg(e.val ORDER BY e.ord), '[]'::jsonb)
    FROM jsonb_array_elements_text(s.content #> '{footer,bottom}')
      WITH ORDINALITY AS e(val, ord)
    WHERE e.val <> 'Built for the room, not the brief'
  )
)
WHERE s.content #> '{footer,bottom}' @> '["Built for the room, not the brief"]'::jsonb;
