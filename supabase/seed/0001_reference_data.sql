-- ADUNYAA — reference data (real geography, no invented content)
-- All 54 African countries + initial priority destinations.
-- Launch markets: France, United Kingdom, Canada, United States.
-- Further countries can be inserted at any time; the schema supports every ISO country.

insert into public.sections (key, name_en, name_fr, is_enabled) values
  ('info',      'Info',      'Info',        true),
  ('mobility',  'Mobility',  'Mobilité',    true),
  ('business',  'Business',  'Business',    true),
  ('stories',   'Stories',   'Récits',      true),
  ('careers',   'Careers',   'Carrières',   false),
  ('return',    'Return',    'Retour',      false),
  ('community', 'Community', 'Communauté',  false),
  ('play',      'Play',      'Play',        false);

insert into public.countries (iso2, name_en, name_fr, continent) values
 ('DZ','Algeria','Algérie','Africa'),('AO','Angola','Angola','Africa'),('BJ','Benin','Bénin','Africa'),
 ('BW','Botswana','Botswana','Africa'),('BF','Burkina Faso','Burkina Faso','Africa'),('BI','Burundi','Burundi','Africa'),
 ('CV','Cabo Verde','Cap-Vert','Africa'),('CM','Cameroon','Cameroun','Africa'),
 ('CF','Central African Republic','République centrafricaine','Africa'),('TD','Chad','Tchad','Africa'),
 ('KM','Comoros','Comores','Africa'),('CG','Congo','Congo','Africa'),
 ('CD','DR Congo','RD Congo','Africa'),('CI','Côte d’Ivoire','Côte d’Ivoire','Africa'),
 ('DJ','Djibouti','Djibouti','Africa'),('EG','Egypt','Égypte','Africa'),
 ('GQ','Equatorial Guinea','Guinée équatoriale','Africa'),('ER','Eritrea','Érythrée','Africa'),
 ('SZ','Eswatini','Eswatini','Africa'),('ET','Ethiopia','Éthiopie','Africa'),('GA','Gabon','Gabon','Africa'),
 ('GM','The Gambia','Gambie','Africa'),('GH','Ghana','Ghana','Africa'),('GN','Guinea','Guinée','Africa'),
 ('GW','Guinea-Bissau','Guinée-Bissau','Africa'),('KE','Kenya','Kenya','Africa'),('LS','Lesotho','Lesotho','Africa'),
 ('LR','Liberia','Libéria','Africa'),('LY','Libya','Libye','Africa'),('MG','Madagascar','Madagascar','Africa'),
 ('MW','Malawi','Malawi','Africa'),('ML','Mali','Mali','Africa'),('MR','Mauritania','Mauritanie','Africa'),
 ('MU','Mauritius','Maurice','Africa'),('MA','Morocco','Maroc','Africa'),('MZ','Mozambique','Mozambique','Africa'),
 ('NA','Namibia','Namibie','Africa'),('NE','Niger','Niger','Africa'),('NG','Nigeria','Nigéria','Africa'),
 ('RW','Rwanda','Rwanda','Africa'),('ST','São Tomé and Príncipe','Sao Tomé-et-Principe','Africa'),
 ('SN','Senegal','Sénégal','Africa'),('SC','Seychelles','Seychelles','Africa'),
 ('SL','Sierra Leone','Sierra Leone','Africa'),('SO','Somalia','Somalie','Africa'),
 ('ZA','South Africa','Afrique du Sud','Africa'),('SS','South Sudan','Soudan du Sud','Africa'),
 ('SD','Sudan','Soudan','Africa'),('TZ','Tanzania','Tanzanie','Africa'),('TG','Togo','Togo','Africa'),
 ('TN','Tunisia','Tunisie','Africa'),('UG','Uganda','Ouganda','Africa'),('ZM','Zambia','Zambie','Africa'),
 ('ZW','Zimbabwe','Zimbabwe','Africa');

insert into public.countries (iso2, name_en, name_fr, continent, is_priority_destination) values
 ('CA','Canada','Canada','North America',true),
 ('US','United States','États-Unis','North America',true),
 ('FR','France','France','Europe',true),
 ('GB','United Kingdom','Royaume-Uni','Europe',true),
 ('ES','Spain','Espagne','Europe',true),
 ('IT','Italy','Italie','Europe',true),
 ('CN','China','Chine','Asia',true),
 ('AE','United Arab Emirates','Émirats arabes unis','Asia',true),
 ('TR','Türkiye','Turquie','Asia',true);

-- Further destinations covered by editorial content (not priority destinations).
insert into public.countries (iso2, name_en, name_fr, continent, is_priority_destination) values
 ('BE','Belgium','Belgique','Europe',false),
 ('DE','Germany','Allemagne','Europe',false),
 ('PT','Portugal','Portugal','Europe',false)
on conflict (iso2) do nothing;

update public.countries set is_launch_market = true where iso2 in ('FR','GB','CA','US');
