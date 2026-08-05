insert into public.forum_categories (slug, name, description, sort_order)
values
  ('brewing', 'Brewing', 'Methods, recipes, grinders, water, and technique.', 10),
  ('travel', 'Travel', 'Coffee city guides, remote work spots, and hidden corners.', 20),
  ('owners', 'Owners', 'Operational conversations for cafe and roastery teams.', 30),
  ('beans', 'Beans', 'Origins, processing, roasters, and tasting notes.', 40)
on conflict (slug) do nothing;
