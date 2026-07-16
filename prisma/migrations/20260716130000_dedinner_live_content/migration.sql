-- Retire the prominent "dinner" copy on any live site still running the old
-- default text. Each statement is guarded to match the previous default exactly,
-- so a site whose owner has since edited these fields is left untouched. Content
-- lives in the SiteSettings.content JSONB document, so we patch it in place.

-- §01 manifesto lede: "A birthday dinner that night" -> "A baby shower that afternoon".
UPDATE "SiteSettings"
SET content = jsonb_set(
  content,
  '{manifesto,clede}',
  '"A class at seven in the morning. A baby shower that afternoon. Same plaster, same floor, same room. Pay by transfer; the code arrives by email once it clears."'::jsonb
)
WHERE content #>> '{manifesto,clede}'
  = 'A class at seven in the morning. A birthday dinner that night. Same plaster, same floor, same room. Pay by transfer; the code arrives by email once it clears.';

-- §01 pull headline: replace the "*sit ten for dinner.*" token, preserving order.
UPDATE "SiteSettings" s
SET content = jsonb_set(
  s.content,
  '{manifesto,pullWords}',
  (
    SELECT jsonb_agg(
      CASE WHEN e.val = '*sit ten for dinner.*'
           THEN '*host a party for ten.*'
           ELSE e.val END
      ORDER BY e.ord
    )
    FROM jsonb_array_elements_text(s.content #> '{manifesto,pullWords}')
      WITH ORDINALITY AS e(val, ord)
  )
)
WHERE s.content #> '{manifesto,pullWords}' @> '["*sit ten for dinner.*"]'::jsonb;

-- Meta description: "For shoots, classes, dinners, workshops and quiet days."
UPDATE "SiteSettings"
SET content = jsonb_set(
  content,
  '{meta,description}',
  '"StudioONE — a bare, daylit studio in Sutton Village, Hull. £45 the first hour, less for each after, one-hour minimum. Pay by bank transfer; your door code arrives by email once it clears. For classes, parties, baby showers, photo shoots and quiet days."'::jsonb
)
WHERE content #>> '{meta,description}'
  = 'StudioONE — a bare, daylit studio in Sutton Village, Hull. £45 the first hour, less for each after, one-hour minimum. Pay by bank transfer; your door code arrives by email once it clears. For shoots, classes, dinners, workshops and quiet days.';
