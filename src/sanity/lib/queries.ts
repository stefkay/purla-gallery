const imageFields = /* groq */ `
  _key,
  alt,
  altBg,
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
    priceEur,
    "legacyPriceEur": price.en,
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

// Fetch only the fixed published homepage document and resolve piece IDs
// against the same eligible catalog used by the gallery and detail routes.
export const homepageSettingsQuery = /* groq */ `
  *[_type == "homepageSettings" && _id == "homepageSettings"][0] {
    heroTitle { en, bg },
    heroDescription { en, bg },
    "heroProductId": heroProduct._ref,
    heroImage { ${imageFields} },
    "featuredProductIds": featuredProducts[]._ref,
    story {
      title { en, bg },
      text { en, bg },
      image { ${imageFields} }
    }
  }
`;
