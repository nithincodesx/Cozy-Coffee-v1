-- Keep user-provided shop images visible to the directory search RPC.
create or replace function public.search_coffee_shops(
  search_query text,
  lat double precision,
  lng double precision,
  radius_km double precision,
  needs_wifi boolean,
  needs_quiet boolean,
  result_limit int
)
returns table (
  id uuid,
  slug text,
  name text,
  city text,
  country text,
  distance_km double precision,
  wifi_score numeric,
  noise_level text,
  latitude double precision,
  longitude double precision,
  price_level int,
  image_url text,
  average_rating double precision
)
language sql
stable
as $$
  select
    s.id,
    s.slug,
    s.name,
    s.city,
    s.country,
    case
      when lat is null or lng is null then null
      else st_distance(s.location, st_makepoint(lng, lat)::geography) / 1000
    end as distance_km,
    s.wifi_score,
    s.noise_level,
    st_y(s.location::geometry) as latitude,
    st_x(s.location::geometry) as longitude,
    s.price_level,
    coalesce(
      s.direct_image_url,
      (select storage_path from public.shop_photos p where p.shop_id = s.id order by created_at asc limit 1),
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=900&auto=format&fit=crop'
    ) as image_url,
    coalesce(
      (select avg(rating)::double precision from public.shop_reviews r where r.shop_id = s.id),
      0.0
    ) as average_rating
  from public.coffee_shops s
  where
    (search_query is null or s.name ilike '%' || search_query || '%' or s.city ilike '%' || search_query || '%')
    and (lat is null or lng is null or st_dwithin(s.location, st_makepoint(lng, lat)::geography, radius_km * 1000))
    and (needs_wifi is null or needs_wifi = false or s.wifi_score >= 4)
    and (needs_quiet is null or needs_quiet = false or s.noise_level = 'quiet')
  order by
    case when lat is null or lng is null then 0 else st_distance(s.location, st_makepoint(lng, lat)::geography) end,
    s.verified_at desc nulls last
  limit least(result_limit, 50);
$$;
