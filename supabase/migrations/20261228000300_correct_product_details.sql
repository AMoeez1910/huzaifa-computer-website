-- Corrects product details found while reviewing the website. Each change only
-- applies while the product still has the old value, so edits made in the admin
-- panel are never overwritten and the file is safe to run again.

-- The description column may be text or jsonb. Going through jsonb works for both.
create or replace function pg_temp.set_description(product_id text, points text[])
returns void language sql as $$
  update public.printers p
  set description = (
    select filled.description
    from jsonb_populate_record(
      p,
      jsonb_build_object('description', jsonb_build_object('root', jsonb_build_object(
        'type', 'root', 'version', 1, 'direction', null, 'format', '', 'indent', 0,
        'children', jsonb_build_array(jsonb_build_object(
          'type', 'list', 'listType', 'bullet', 'tag', 'ul', 'start', 1,
          'version', 1, 'direction', null, 'format', '', 'indent', 0,
          'children', (
            select jsonb_agg(jsonb_build_object(
              'type', 'listitem', 'value', i, 'version', 1,
              'direction', null, 'format', '', 'indent', 0,
              'children', jsonb_build_array(
                jsonb_build_object('type', 'text', 'version', 1, 'mode', 'normal',
                  'style', '', 'detail', 0, 'format', 1, 'text', points[i][1] || ':'),
                jsonb_build_object('type', 'text', 'version', 1, 'mode', 'normal',
                  'style', '', 'detail', 0, 'format', 0, 'text', ' ' || points[i][2])
              )
            ) order by i)
            from generate_subscripts(points, 1) i
          )
        ))
      ))::text)
    ) filled
  )
  where p.id::text = product_id;
$$;

drop table if exists pg_temp.new_descriptions;
create temp table new_descriptions (id text primary key, points text[]);
insert into new_descriptions (id, points) values
  -- HP 1005 Laser Printer
  ('86833c8f-e98c-436f-b215-b649a466f30e', array[
    ['Black and white laser', 'Prints up to 14 pages per minute on A4.'],
    ['Simple USB setup', 'Connects straight to one computer with a USB cable. It has no network or Wi-Fi.']
  ]),
  -- HP Color LaserJet Pro MFP 477fdw
  ('496306b5-c009-45b2-a0a7-4f0b40c1f0bd', array[
    ['Print, copy, scan and fax in color', 'Prints up to 27 pages per minute on A4, in color or black and white.'],
    ['Automatic two-sided printing', 'Saves paper on longer documents.'],
    ['Wi-Fi and Ethernet', 'Share it with the whole office. The 50-sheet feeder scans and copies stacks of pages.']
  ]),
  -- HP Color LaserJet Pro MFP 277fdw
  ('d67444d3-43d2-4390-8aa5-4d3f26760879', array[
    ['Print, copy, scan and fax in color', 'Prints up to 18 pages per minute on A4, in color or black and white.'],
    ['Automatic two-sided printing', 'Saves paper on longer documents.'],
    ['Wi-Fi and Ethernet', 'Print from any computer or phone on your network.']
  ]),
  -- HP 1020
  ('638281e2-9caa-48d9-acc5-2e74d6747178', array[
    ['Black and white laser', 'Prints up to 14 pages per minute on A4.'],
    ['Simple USB setup', 'Connects straight to one computer with a USB cable. It has no network or Wi-Fi.']
  ]),
  -- HP Laser Printer MFP M26a
  ('a8ae352a-97bf-4d18-80c4-c0f7b8e95ebf', array[
    ['Print, copy and scan', 'A black and white laser printer that prints up to 18 pages per minute on A4.'],
    ['Simple USB setup', 'Connects straight to one computer with a USB cable. It has no network or Wi-Fi.']
  ]),
  -- HP 1022n
  ('87ee064b-cbaf-444e-a1b5-de42034705d5', array[
    ['Black and white laser', 'Prints up to 18 pages per minute on A4.'],
    ['Ethernet and USB', 'Connect it to your office network to share it, or to one computer by USB.']
  ]),
  -- HP 402n Laser Printer
  ('8734d112-3945-4252-94a3-f67f431608cc', array[
    ['Fast black and white laser', 'Prints up to 38 pages per minute on A4.'],
    ['Ethernet and USB', 'Connect it to your office network so everyone can print. Two-sided printing is manual.']
  ]),
  -- HP Color Laser 452dn
  ('ef6da9b1-6127-459f-a607-e4578b06f81a', array[
    ['Color laser', 'Prints up to 27 pages per minute on A4, in color or black and white.'],
    ['Automatic two-sided printing', 'Saves paper on longer documents.'],
    ['Ethernet and USB', 'Connect it to your office network so everyone can print.']
  ]),
  -- HP LaserJet Pro MFP130fn
  ('5fe82c14-5054-4488-be4f-9798e0de81d4', array[
    ['Print, copy, scan and fax', 'A black and white laser printer that prints up to 22 pages per minute on A4.'],
    ['35-sheet document feeder', 'Copy or scan a stack of pages in one go.'],
    ['Ethernet and USB', 'Connect it to your office network by cable. It has no Wi-Fi.']
  ]),
  -- HP LaserJet Pro MFP 227fdw
  ('7b2c2efc-33a6-4961-83db-ec502879ea9a', array[
    ['Print, copy, scan and fax', 'A black and white laser printer that prints up to 28 pages per minute on A4.'],
    ['Automatic two-sided printing', 'Saves paper on longer documents.'],
    ['Wi-Fi and touchscreen', 'Print from any computer or phone on your network. The 35-sheet feeder handles stacks of pages.']
  ]),
  -- HP 1102w Laser Printer
  ('df079df2-f66a-43bf-b60f-4d02966b9a19', array[
    ['Black and white laser', 'Prints up to 18 pages per minute on A4.'],
    ['Wi-Fi and USB', 'Print without a cable from any computer on your Wi-Fi.']
  ]),
  -- HP 1102 Laser Printer
  ('ed3c0d06-ae8c-422a-88e9-2ae4d9ada9d6', array[
    ['Black and white laser', 'Prints up to 18 pages per minute on A4.'],
    ['Simple USB setup', 'Connects straight to one computer with a USB cable. It has no network or Wi-Fi.']
  ]),
  -- HP LaserJet Pro MFP 227fdn
  ('cb3c57c8-2f1e-4af8-a7c7-da98abd4de17', array[
    ['Print, copy, scan and fax', 'A black and white laser printer that prints up to 28 pages per minute on A4.'],
    ['Automatic two-sided printing', 'Saves paper on longer documents.'],
    ['35-sheet document feeder', 'Copy or scan a stack of pages in one go.']
  ]),
  -- HP LaserJet Pro MFP 130fnw
  ('94dcfb87-7f73-43d6-ad2e-0036e62af7f9', array[
    ['Print, copy, scan and fax', 'A black and white laser printer that prints up to 22 pages per minute on A4.'],
    ['Wi-Fi and Ethernet', 'Print from any computer or phone on your network.'],
    ['35-sheet document feeder', 'Copy or scan a stack of pages in one go.']
  ]),
  -- HP Color LaserJet Pro MFP 175nw
  ('e0e3fa40-6a53-486c-baa9-db83317973a8', array[
    ['Print, copy and scan in color', 'A color laser printer for small offices with mostly black and white pages and some color.'],
    ['Wi-Fi and Ethernet', 'Print from any computer on your network.']
  ]),
  -- HP Color Laser Pro 200nw
  ('4ec4b164-4328-4c08-8bb6-53f3aaa9390c', array[
    ['Color laser', 'Prints up to 14 pages per minute, in color or black and white.'],
    ['Wi-Fi and Ethernet', 'Print from any computer on your network.'],
    ['Touchscreen', 'Change settings on the printer itself.']
  ]),
  -- HP Laser Printer 400n
  ('a7460554-df7a-409d-b80f-f95d92574dbd', array[
    ['Fast black and white laser', 'Prints more than 30 pages per minute.'],
    ['Ethernet and USB', 'Connect it to your office network so everyone can print. It has no Wi-Fi.']
  ]),
  -- HP 3015n Laser Printer
  ('abc99d6a-a218-48ce-9c40-0031aa69d185', array[
    ['Heavy-duty black and white laser', 'Prints up to 40 pages per minute on A4.'],
    ['Ethernet and USB', 'Connect it to your office network so everyone can print.'],
    ['Built for busy offices', 'HP rates it for up to 100,000 pages in a month.']
  ]),
  -- HP Laser jet1300
  ('59800b63-ca82-4634-a4b5-2aa1b8114e4c', array[
    ['Black and white laser', 'Prints up to 19 pages per minute on A4.'],
    ['USB and parallel ports', 'Connects straight to one computer, including older ones.']
  ]),
  -- HP Color LaserJet CP1518ni Printer
  ('374945e3-258e-45aa-a5ba-1dbd8e9cf537', array[
    ['Color laser', 'Prints up to 8 color pages or 12 black and white pages per minute on A4.'],
    ['Ethernet and USB', 'Connect it to your office network or to one computer by USB.']
  ]),
  -- HP Laser jet Enterprise M527n
  ('f10bc074-5850-4b93-bfbb-7e05c85e4c73', array[
    ['Print, copy and scan for busy offices', 'A black and white laser printer that prints up to 43 pages per minute on A4.'],
    ['Large color touchscreen', 'Start copies and scans from the 8-inch screen.']
  ]),
  -- HP Laser Printer 2055dn
  ('77a7621d-79ad-469f-86f6-48c36e71e222', array[
    ['Fast black and white laser', 'Prints up to 33 pages per minute on A4.'],
    ['Automatic two-sided printing', 'Saves paper on longer documents.'],
    ['Ethernet and USB', 'Connect it to your office network so everyone can print.']
  ]),
  -- HP Color Laser 254dw
  ('3c7385a4-a87c-4516-88aa-8e3511319d3b', array[
    ['Color laser', 'Prints up to 21 pages per minute on A4, in color or black and white.'],
    ['Automatic two-sided printing', 'Saves paper on longer documents.'],
    ['Wi-Fi and Ethernet', 'Print from any computer or phone on your network.']
  ]);

-- Printers with no description. Speeds are HP's published figures.
select pg_temp.set_description(n.id, n.points)
from new_descriptions n
join public.printers p on p.id::text = n.id
where coalesce(to_jsonb(p.description) #>> '{}', '') !~ '"text":\s*"[^"]*[^"\s]';

-- Descriptions that were wrong: two black and white printers promised color
-- printing, and one had a leftover "Headline:" label.
truncate new_descriptions;
insert into new_descriptions (id, points) values
  -- HP Laser Printer MFP225DN
  ('7cd86826-e038-4723-8142-a783d8ede53e', array[
    ['Print, copy, scan and fax', 'A black and white laser printer that prints up to 25 pages per minute on A4.'],
    ['Automatic two-sided printing', 'Saves paper on longer documents.'],
    ['Ethernet and USB', 'Connect it to your office network by cable. It has no Wi-Fi.']
  ]),
  -- HP Laser Printer MFP225Dw
  ('f2824255-a53f-496a-a34a-18654d04be97', array[
    ['Print, copy, scan and fax', 'A black and white laser printer that prints up to 25 pages per minute on A4.'],
    ['Automatic two-sided printing', 'Saves paper on longer documents.'],
    ['Wi-Fi and touchscreen', 'Print from any computer or phone on your network.']
  ]),
  -- HP LaserJet 5200
  ('e0961da6-d8a0-4c5a-9f46-b8c3b7becda6', array[
    ['Prints on A3 and A4', 'A black and white laser printer for large sheets such as plans, ledgers and posters.'],
    ['Made for office volumes', 'Its high-capacity toner keeps the cost of each page low.']
  ]);

select pg_temp.set_description(n.id, n.points)
from new_descriptions n
join public.printers p on p.id::text = n.id
where to_jsonb(p.description) #>> '{}' ~ 'Color printing|Headline:';

-- Descriptions full of sales talk, said plainly with the same facts. The code
-- after each id is the md5 of the old wording, so a description that has been
-- edited since is left alone.
drop table if exists pg_temp.plain_descriptions;
create temp table plain_descriptions (id text primary key, old_words text, points text[]);
insert into plain_descriptions (id, old_words, points) values
  -- HP Color LaserJet Pro MFP M177fw
  ('0f5a3b36-73ff-4cbe-8b95-bf67cff323ea', 'f163940696e7567227e1dc2d5cbf7a1f', array[
    ['Print, copy, scan and fax in color', 'One compact machine for a small office.'],
    ['Wi-Fi', 'Print from a phone, tablet or laptop.']
  ]),
  -- HP LaserJet Pro MFP M130nw
  ('107b13e9-5f77-4eb0-8d8f-777d1f1e70f0', 'fe805f0544595a3137fa0c4b48183206', array[
    ['Print, copy and scan', 'A black and white laser printer that prints up to 23 pages per minute. It scans in color.'],
    ['Wi-Fi and Ethernet', 'Print from any computer or phone on your network.']
  ]),
  -- HP Color LaserJet Pro MFP 281fw
  ('2846196f-3026-4335-8b36-beece1edc827', 'b7f6aad6b410b74253f2eda4513bdf76', array[
    ['Print, copy, scan and fax in color', 'An all-in-one color laser printer for the office.'],
    ['Wi-Fi and Ethernet', 'Print from any computer or phone on your network.']
  ]),
  -- HP LaserJet Pro M404dn
  ('2fc5c1f6-c6fd-4c89-93db-0091dca8fd2e', '7d60bc671e21121126465d69074f0323', array[
    ['Fast black and white laser', 'Prints up to 40 pages per minute.'],
    ['Automatic two-sided printing', 'Saves paper on longer documents.'],
    ['Ethernet', 'Connect it to your office network so everyone can print.']
  ]),
  -- HP LaserJet P2015
  ('33ed7269-d225-401a-a27b-b668f9214397', '5ffb5d8dea90f64a864bd843e2a6c25b', array[
    ['Black and white laser', 'Prints up to 27 pages per minute.'],
    ['Made for daily use', 'Suits a home or a busy office.']
  ]),
  -- HP Color LaserJet Pro MFP M280nw
  ('43aa37b9-96b6-4c03-91a4-f59f4f86b36c', 'bbbd25841e44a2a4a07ff7b3cabff31e', array[
    ['Print, copy and scan in color', 'Prints up to 21 pages per minute.'],
    ['Wi-Fi and Ethernet', 'Print from any computer on your network, or from a phone with the HP Smart app.']
  ]),
  -- HP LaserJet Enterprise M506dn
  ('5b734cfe-6a5f-4a34-ae47-0bbdcd5b7b18', '50477408a6052061489643524647392a', array[
    ['Fast black and white laser', 'Prints up to 45 pages per minute.'],
    ['Automatic two-sided printing', 'Saves paper on longer documents.'],
    ['Ethernet', 'Connect it to your office network so everyone can print.']
  ]),
  -- HP LaserJet P1006
  ('8139fc77-93d4-4541-b85a-adc5cbfbc3af', '56acf7e4c440045c712239ea5a0acb62', array[
    ['Black and white laser', 'Prints sharp, clear text.'],
    ['Small', 'Fits on a crowded desk or a small shelf.']
  ]),
  -- Epson EcoTank L3250W
  ('965e483a-50a4-4f2b-a2fc-1bd1c0c30e6b', 'd8d18e16de686f439489fcf28632e20c', array[
    ['Color ink tank printer', 'Prints sharp text and borderless photos.'],
    ['Wi-Fi', 'Print or scan from a phone, tablet or laptop with the Epson Smart Panel app.']
  ]),
  -- HP LaserJet Pro M102w
  ('a1ae7363-8882-4719-9299-4ced392a3919', '3e7624b14a1627460a8dddb728ba1164', array[
    ['Black and white laser', 'Prints up to 23 pages per minute.'],
    ['Wi-Fi', 'Print from a phone or tablet with Apple AirPrint, or with Wi-Fi Direct when there is no router.']
  ]),
  -- Samsung ProXpress M3320ND
  ('aadb1f87-4742-4f47-90cf-87ebee303b67', '44516669155b6e54ad98e621ab3128cf', array[
    ['Black and white laser', 'High-yield toner keeps the cost of each page low.'],
    ['Automatic two-sided printing', 'Saves paper on longer documents.'],
    ['Ethernet', 'Connect it to your office network so everyone can print.']
  ]),
  -- HP Color LaserJet Pro MFP 179fw
  ('bf9a1f97-8e9b-4f12-89aa-322c045e4724', 'fe2c320c048d62735d55ca01a060b2b6', array[
    ['Print, copy, scan and fax in color', 'An all-in-one color laser printer for the office.'],
    ['Wi-Fi and Ethernet', 'Print from any computer or phone on your network.']
  ]),
  -- HP Color LaserJet Pro MFP 479fdw
  ('dcd8373e-c904-4f36-b6a1-ea7f4065e1d8', '443141d3f1dc950aa5ef23c2e274461b', array[
    ['Print, copy, scan and fax in color', 'An all-in-one color laser printer for the office.'],
    ['Automatic two-sided printing', 'Saves paper on longer documents.'],
    ['Wi-Fi and Ethernet', 'Print from any computer or phone on your network.']
  ]),
  -- HP Color LaserJet Pro MFP M477fdw
  ('e120414c-779b-45b0-983f-e65f94786999', '2af664b86068531a55860131c7ce5321', array[
    ['Print, copy, scan and fax in color', 'One wireless machine for the whole office.'],
    ['Automatic two-sided printing', 'Saves paper on longer documents.']
  ]),
  -- HP LaserJet M1522nf
  ('e90e66e3-b7a5-46ce-a9ac-c8ed1ad0127c', '375cd3f9ee4ddaddb0660b63e9029b3b', array[
    ['Print, copy, scan and fax', 'A black and white all-in-one laser printer.'],
    ['Ethernet', 'Connect it to your office network so everyone can print.']
  ]),
  -- HP Color LaserJet Pro MFP 200fw
  ('efe77930-6544-49c4-ab95-733a54b01510', 'fe2c320c048d62735d55ca01a060b2b6', array[
    ['Print, copy, scan and fax in color', 'An all-in-one color laser printer for the office.'],
    ['Wi-Fi and Ethernet', 'Print from any computer or phone on your network.']
  ]);

select pg_temp.set_description(n.id, n.points)
from plain_descriptions n
join public.printers p on p.id::text = n.id
where (
  select md5(string_agg(word #>> '{}', '|' order by position))
  from jsonb_path_query(
    case when to_jsonb(p.description) #>> '{}' like '{%'
      then (to_jsonb(p.description) #>> '{}')::jsonb end,
    'strict $.** ? (@.type == "text").text'
  ) with ordinality as words (word, position)
) = n.old_words;

-- Wrong brand and function.
update public.printers set brand = 'Samsung'
where id::text = 'aadb1f87-4742-4f47-90cf-87ebee303b67' and brand = 'HP';
-- The M254dw only prints. It cannot copy or scan.
update public.printers set function = 'Printer'
where id::text = '3c7385a4-a87c-4516-88aa-8e3511319d3b' and function = 'All-in-One';

-- Model names, matched to HP's own model list and the label on each photo.
update public.printers p set name = fixed.name
from (values
  ('7cd86826-e038-4723-8142-a783d8ede53e', 'HP Laser  Printer MFP225DN ', 'HP LaserJet Pro MFP M225dn'),
  ('f2824255-a53f-496a-a34a-18654d04be97', 'HP Laser  Printer MFP225Dw', 'HP LaserJet Pro MFP M225dw'),
  ('59800b63-ca82-4634-a4b5-2aa1b8114e4c', 'HP Laser jet1300', 'HP LaserJet 1300'),
  ('f10bc074-5850-4b93-bfbb-7e05c85e4c73', 'HP Laser jet Enterprise M527n', 'HP LaserJet Enterprise M527n'),
  ('d67444d3-43d2-4390-8aa5-4d3f26760879', 'HP Color LaserJet Pro MFP 277fdw', 'HP Color LaserJet Pro MFP M277dw'),
  ('94dcfb87-7f73-43d6-ad2e-0036e62af7f9', 'HP LaserJet Pro MFP 130fnw', 'HP LaserJet Pro MFP M130fw'),
  ('5fe82c14-5054-4488-be4f-9798e0de81d4', 'HP LaserJet Pro MFP130fn', 'HP LaserJet Pro MFP M130fn'),
  ('bf9a1f97-8e9b-4f12-89aa-322c045e4724', 'HP Color LaserJet Pro MFP 179fw', 'HP Color Laser MFP 179fnw'),
  ('4ec4b164-4328-4c08-8bb6-53f3aaa9390c', 'HP Color Laser Pro 200nw', 'HP LaserJet Pro 200 Color M251nw'),
  ('efe77930-6544-49c4-ab95-733a54b01510', 'HP Color LaserJet Pro MFP 200fw', 'HP LaserJet Pro 200 Color MFP M276nw'),
  ('a7460554-df7a-409d-b80f-f95d92574dbd', 'HP Laser Printer 400n', 'HP LaserJet Pro 400 M401n')
) as fixed (id, old_name, name)
where p.id::text = fixed.id and p.name = fixed.old_name;

-- Stray spaces.
update public.printers set name = trim(regexp_replace(name, '\s+', ' ', 'g'))
where name <> trim(regexp_replace(name, '\s+', ' ', 'g'));
update public.accessories set name = trim(regexp_replace(name, '\s+', ' ', 'g'))
where name <> trim(regexp_replace(name, '\s+', ' ', 'g'));

-- The Epson opened on an advert. Show the plain product photo first instead.
update public.printers p set (main_image, images) = (
  select swapped.main_image, swapped.images
  from jsonb_populate_record(p, jsonb_build_object(
    'main_image', to_jsonb(p.images) -> 1,
    'images', jsonb_build_array(to_jsonb(p.images) -> 0, p.main_image)
  )) swapped
)
where p.id::text = '965e483a-50a4-4f2b-a2fc-1bd1c0c30e6b'
  and p.main_image like '%/1782995657669-2h5b0hf.png'
  and jsonb_array_length(to_jsonb(p.images)) = 2;
