-- Seed Coffee Shops
insert into public.coffee_shops (
  slug,
  name,
  description,
  address,
  city,
  region,
  country,
  location,
  price_level,
  wifi_score,
  power_outlets_score,
  noise_level,
  verified_at
)
values
  (
    'cozy-central-london',
    'The Espresso Room',
    'A snug coffee room in the heart of Bloomsbury offering world-class espresso drinks and single-origin filter Coffees.',
    '71-72 Great Russell St',
    'London',
    'England',
    'United Kingdom',
    st_makepoint(-0.1264, 51.5192)::geography,
    2,
    4.5,
    3.5,
    'quiet',
    now()
  ),
  (
    'pavement-coffeehouse',
    'Pavement Coffeehouse',
    'Wide windows, rustic concrete floors, and a gorgeous mahogany espresso bar. Excellent wifi and workspace.',
    '44 Gainsborough St',
    'Boston',
    'Massachusetts',
    'United States',
    st_makepoint(-71.0872, 42.3429)::geography,
    1,
    4.8,
    4.5,
    'moderate',
    now()
  ),
  (
    'monmouth-coffee-covent',
    'Monmouth Coffee Company',
    'Bustling, lively atmosphere serving woodroom-roasted beans and loose leaf teas. A true community staple.',
    '27 Monmouth St',
    'London',
    'England',
    'United Kingdom',
    st_makepoint(-0.1274, 51.5137)::geography,
    3,
    3.0,
    2.0,
    'lively',
    now()
  ),
  (
    'blue-bottle-shinjuku',
    'Blue Bottle Coffee Tokyo',
    'Minimalist space with premium coffee, handcrafted pastries, and light lunch fare.',
    '4-1-6 Shinjuku',
    'Tokyo',
    'Tokyo',
    'Japan',
    st_makepoint(139.7029, 35.6897)::geography,
    4,
    4.2,
    4.0,
    'moderate',
    now()
  ),
  (
    'sightglass-soma',
    'Sightglass Coffee SOMA',
    'Massive open-layout wood-framed roastery with high ceiling, custom copper brew bars and seating upstairs.',
    '270 7th St',
    'San Francisco',
    'California',
    'United States',
    st_makepoint(-122.4085, 37.7770)::geography,
    3,
    4.0,
    3.0,
    'lively',
    now()
  )
on conflict (slug) do nothing;

-- Seed some photo URLs for these shops
insert into public.shop_photos (
  shop_id,
  storage_path,
  alt_text,
  width,
  height
)
select
  id,
  'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=900&auto=format&fit=crop',
  'Interior of ' || name,
  1200,
  900
from public.coffee_shops where slug = 'cozy-central-london'
on conflict do nothing;

insert into public.shop_photos (
  shop_id,
  storage_path,
  alt_text,
  width,
  height
)
select
  id,
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=900&auto=format&fit=crop',
  'Barista counter at ' || name,
  1200,
  900
from public.coffee_shops where slug = 'pavement-coffeehouse'
on conflict do nothing;

insert into public.shop_photos (
  shop_id,
  storage_path,
  alt_text,
  width,
  height
)
select
  id,
  'https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=900&auto=format&fit=crop',
  'Fresh pastries at ' || name,
  1200,
  900
from public.coffee_shops where slug = 'monmouth-coffee-covent'
on conflict do nothing;

insert into public.shop_photos (
  shop_id,
  storage_path,
  alt_text,
  width,
  height
)
select
  id,
  'https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=900&auto=format&fit=crop',
  'Drip coffee stand at ' || name,
  1200,
  900
from public.coffee_shops where slug = 'blue-bottle-shinjuku'
on conflict do nothing;

insert into public.shop_photos (
  shop_id,
  storage_path,
  alt_text,
  width,
  height
)
select
  id,
  'https://images.unsplash.com/photo-1507133750040-4a8f57021571?q=80&w=900&auto=format&fit=crop',
  'Roasting deck at ' || name,
  1200,
  900
from public.coffee_shops where slug = 'sightglass-soma'
on conflict do nothing;

-- Seed Ernakulam and Thrissur Coffee Shops
insert into public.coffee_shops (
  slug,
  name,
  description,
  address,
  city,
  region,
  country,
  location,
  price_level,
  wifi_score,
  power_outlets_score,
  noise_level,
  verified_at
)
values
  (
    'fort-kochi-roastery',
    'Pepper & Roast Specialty Coffee',
    'A heritage Dutch-colonial warehouse turned artisanal roastery overlooking the Arabian Sea. We source shade-grown micro-lots directly from Wayanad and Chikmagalur.',
    '1/428, Rose Street, Fort Kochi',
    'Ernakulam (Fort Kochi)',
    'Kerala',
    'India',
    st_makepoint(76.2421, 9.9658)::geography,
    2,
    4.8,
    4.5,
    'quiet',
    now()
  ),
  (
    'panampilly-brew-lab',
    'The Daily Cup — Panampilly Nagar',
    'A sleek, glass-and-walnut third-wave brew lab designed for deep focus and collaborative meetings. Equipped with a custom Slayer espresso machine.',
    'G-24, Main Avenue, Panampilly Nagar',
    'Ernakulam (Panampilly Nagar)',
    'Kerala',
    'India',
    st_makepoint(76.2999, 9.9531)::geography,
    3,
    5.0,
    4.9,
    'moderate',
    now()
  ),
  (
    'edappally-courtyard-cafe',
    'Monsoon Yard Coffee & Bakehouse',
    'A serene open-air courtyard café nestled under tropical palms and terracotta clay roofs. We bake our sourdough and cardamom buns fresh every morning.',
    '44/120, Toll Junction, NH 66, Edappally',
    'Ernakulam (Edappally)',
    'Kerala',
    'India',
    st_makepoint(76.3084, 10.0261)::geography,
    2,
    4.2,
    3.5,
    'quiet',
    now()
  ),
  (
    'swaraj-round-brewery',
    'Swaraj Round Specialty Brews',
    'Located in the cultural heart of Thrissur overlooking the Vadakkumnathan temple grounds. We blend traditional Kerala bronze-vessel brewing with precision extraction.',
    '12/45, Palace Road, Swaraj Round West',
    'Thrissur',
    'Kerala',
    'India',
    st_makepoint(76.2144, 10.5276)::geography,
    2,
    4.6,
    4.2,
    'moderate',
    now()
  ),
  (
    'punkunnam-bean-studio',
    'Sakthan Heritage Coffee Studio',
    'An intimate neighborhood tasting room and coffee literature library featuring weekly rotating guest roasters from across India.',
    '8/102, Shornur Road, Near Punkunnam Railway Station',
    'Thrissur (Punkunnam)',
    'Kerala',
    'India',
    st_makepoint(76.2081, 10.5392)::geography,
    3,
    4.5,
    4.8,
    'quiet',
    now()
  ),
  (
    'vanchikulam-waterside-cafe',
    'Waterside Roasters — Vanchikulam',
    'A peaceful waterfront cafe featuring outdoor wooden deck seating along the restored Vanchikulam canal. Perfect for sunset reading and cold brew.',
    '21/88, Vanchikulam Canal Road, Kuttipuzha Nagar',
    'Thrissur (Vanchikulam)',
    'Kerala',
    'India',
    st_makepoint(76.2055, 10.5123)::geography,
    2,
    4.0,
    3.8,
    'moderate',
    now()
  )
on conflict (slug) do nothing;

-- Seed Photos for Kerala Shops
insert into public.shop_photos (shop_id, storage_path, alt_text, width, height)
select id, '/shops/fort-kochi.png', 'Interior of ' || name, 1200, 900 from public.coffee_shops where slug = 'fort-kochi-roastery' on conflict do nothing;

insert into public.shop_photos (shop_id, storage_path, alt_text, width, height)
select id, '/shops/panampilly.png', 'Interior of ' || name, 1200, 900 from public.coffee_shops where slug = 'panampilly-brew-lab' on conflict do nothing;

insert into public.shop_photos (shop_id, storage_path, alt_text, width, height)
select id, '/shops/edappally.png', 'Interior of ' || name, 1200, 900 from public.coffee_shops where slug = 'edappally-courtyard-cafe' on conflict do nothing;

insert into public.shop_photos (shop_id, storage_path, alt_text, width, height)
select id, '/shops/swaraj-round.png', 'Interior of ' || name, 1200, 900 from public.coffee_shops where slug = 'swaraj-round-brewery' on conflict do nothing;

insert into public.shop_photos (shop_id, storage_path, alt_text, width, height)
select id, '/shops/punkunnam.png', 'Interior of ' || name, 1200, 900 from public.coffee_shops where slug = 'punkunnam-bean-studio' on conflict do nothing;

insert into public.shop_photos (shop_id, storage_path, alt_text, width, height)
select id, '/shops/vanchikulam.png', 'Interior of ' || name, 1200, 900 from public.coffee_shops where slug = 'vanchikulam-waterside-cafe' on conflict do nothing;

