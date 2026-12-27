const imageFields = /* groq */ `
  _key,
  alt,
  crop,
  hotspot,
  asset {
    _type,
    _ref,
    "url": @->url,
    "metadata": @->metadata { dimensions { width, height, aspectRatio } }
  }
`;

// One stable, published catalog for all public gallery routes. The shared
// eligibility check also handles incomplete legacy documents and image refs.
export const productsQuery = /* groq */ `
  *[_type == "product" && defined(slug.current)] | order(_createdAt desc, _id asc) {
    _id,
    slug,
    productNumber,
    title,
    metaTitle,
    metaDescription,
    description,
    price,
    size,
    materials,
    availability,
    tags,
    category->{
      _id, title, slug, sortOrder,
      parent->{_id, title, sortOrder, "hasParent": defined(parent._ref)}
    },
    images[]{${imageFields}},
    thumbnail{${imageFields}}
  }
`;
