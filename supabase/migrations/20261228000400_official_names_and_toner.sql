-- Gives products the model names printed on the machines, which are the names
-- people search for, and says which toner each one takes. Names only change
-- while they still have the old value, and the toner line is only added where it
-- is missing, so nothing written in the admin panel is overwritten.

update public.printers p set name = fixed.name
from (values
  ('86833c8f', 'HP 1005 Laser Printer', 'HP LaserJet P1005'),
  ('638281e2', 'HP 1020', 'HP LaserJet 1020'),
  ('87ee064b', 'HP 1022n', 'HP LaserJet 1022n'),
  ('ed3c0d06', 'HP 1102 Laser Printer', 'HP LaserJet Pro P1102'),
  ('df079df2', 'HP 1102w Laser Printer', 'HP LaserJet Pro P1102w'),
  ('abc99d6a', 'HP 3015n Laser Printer', 'HP LaserJet Enterprise P3015n'),
  ('8734d112', 'HP 402n Laser Printer', 'HP LaserJet Pro M402n'),
  ('3c7385a4', 'HP Color Laser 254dw', 'HP Color LaserJet Pro M254dw'),
  ('ef6da9b1', 'HP Color Laser 452dn', 'HP Color LaserJet Pro M452dn'),
  ('374945e3', 'HP Color LaserJet CP1518ni Printer', 'HP Color LaserJet CP1518ni'),
  ('e0e3fa40', 'HP Color LaserJet Pro MFP 175nw', 'HP LaserJet Pro 100 Color MFP M175nw'),
  ('dcd8373e', 'HP Color LaserJet Pro MFP 479fdw', 'HP Color LaserJet Pro MFP M479fdw'),
  ('77a7621d', 'HP Laser Printer 2055dn', 'HP LaserJet P2055dn'),
  ('a8ae352a', 'HP Laser Printer MFP M26a', 'HP LaserJet Pro MFP M26a'),
  ('cb3c57c8', 'HP LaserJet Pro MFP 227fdn', 'HP LaserJet Pro MFP M227fdn'),
  ('7b2c2efc', 'HP LaserJet Pro MFP 227fdw', 'HP LaserJet Pro MFP M227fdw')
) as fixed (short_id, old_name, name)
where split_part(p.id::text, '-', 1) = fixed.short_id and p.name = fixed.old_name;

-- Left out: models whose cartridge number depends on the region they were sold
-- in (M254dw, M280nw, M404dn, M479fdw, 179fnw).
with toner (short_id, cartridge, part) as (values
  ('86833c8f', '35A', 'CB435A'),
  ('8139fc77', '35A', 'CB435A'),
  ('638281e2', '12A', 'Q2612A'),
  ('87ee064b', '12A', 'Q2612A'),
  ('ed3c0d06', '85A', 'CE285A'),
  ('df079df2', '85A', 'CE285A'),
  ('a8ae352a', '79A', 'CF279A'),
  ('abc99d6a', '55A', 'CE255A'),
  ('8734d112', '26A', 'CF226A'),
  ('77a7621d', '05A', 'CE505A'),
  ('33ed7269', '53A', 'Q7553A'),
  ('59800b63', '13A', 'Q2613A'),
  ('e0961da6', '16A', 'Q7516A'),
  ('5b734cfe', '87A', 'CF287A'),
  ('f10bc074', '87A', 'CF287A'),
  ('e90e66e3', '36A', 'CB436A'),
  ('a7460554', '80A', 'CF280A'),
  ('a1ae7363', '17A', 'CF217A'),
  ('5fe82c14', '17A', 'CF217A'),
  ('94dcfb87', '17A', 'CF217A'),
  ('107b13e9', '17A', 'CF217A'),
  ('cb3c57c8', '30A', 'CF230A'),
  ('7b2c2efc', '30A', 'CF230A'),
  ('7cd86826', '83A', 'CF283A'),
  ('f2824255', '83A', 'CF283A'),
  -- Color printers take four cartridges, so they have no single part number.
  ('374945e3', '125A', null),
  ('e0e3fa40', '126A', null),
  ('0f5a3b36', '130A', null),
  ('4ec4b164', '131A', null),
  ('efe77930', '131A', null),
  ('d67444d3', '201A', null),
  ('ef6da9b1', '410A', null),
  ('496306b5', '410A', null),
  ('e120414c', '410A', null)
),
-- The description column may be text or jsonb. Going through jsonb works for both.
saved as (
  select p.id, t.cartridge, t.part,
    case when to_jsonb(p.description) #>> '{}' like '{%'
      then (to_jsonb(p.description) #>> '{}')::jsonb end as doc
  from public.printers p
  join toner t on t.short_id = split_part(p.id::text, '-', 1)
),
extended as (
  select id, jsonb_insert(doc, '{root,children,0,children,-1}', jsonb_build_object(
    'type', 'listitem', 'version', 1, 'direction', null, 'format', '', 'indent', 0,
    'value', jsonb_array_length(doc #> '{root,children,0,children}') + 1,
    'children', jsonb_build_array(
      jsonb_build_object('type', 'text', 'version', 1, 'mode', 'normal',
        'style', '', 'detail', 0, 'format', 1, 'text', 'Toner:'),
      jsonb_build_object('type', 'text', 'version', 1, 'mode', 'normal',
        'style', '', 'detail', 0, 'format', 0, 'text',
        case when part is null
          then format(' Takes HP %s cartridges in black, cyan, magenta and yellow.', cartridge)
          else format(' Takes the HP %s (%s) cartridge.', cartridge, part)
        end)
    )
  ), true) as doc
  from saved
  where doc #>> '{root,children,0,type}' = 'list'
    and doc::text not like '%' || cartridge || '%'
)
update public.printers p set description = (
  select filled.description
  from jsonb_populate_record(p, jsonb_build_object('description', extended.doc::text)) filled
)
from extended
where p.id = extended.id;
