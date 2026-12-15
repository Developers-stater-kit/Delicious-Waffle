// Phase 2 Sanity v3 schema blueprint matching content/menu.json
export const menuItemSanitySchema = {
  name: 'menuItem',
  title: 'Menu Item',
  type: 'document',
  fields: [
    { name: 'name', title: 'Name', type: 'string' },
    {
      name: 'category',
      title: 'Category',
      type: 'string',
      options: { list: ['Classic', 'Fruity', 'Loaded', 'Drinks'] },
    },
    { name: 'price', title: 'Price', type: 'number' },
    { name: 'description', title: 'Description (2 lines)', type: 'text', rows: 2 },
    { name: 'image', title: 'Photo', type: 'image', options: { hotspot: true } },
    { name: 'imageAlt', title: 'Image Alt Text', type: 'string' },
    { name: 'available', title: 'Available', type: 'boolean', initialValue: true },
    { name: 'order', title: 'Sort Order', type: 'number' },
  ],
};

export const reviewSanitySchema = {
  name: 'review',
  title: 'Customer Review',
  type: 'document',
  fields: [
    { name: 'author', title: 'Author', type: 'string' },
    { name: 'handle', title: 'Handle or Source', type: 'string' },
    { name: 'initials', title: 'Avatar Initials', type: 'string' },
    { name: 'quote', title: 'Quote', type: 'text', rows: 3 },
    { name: 'rating', title: 'Stars (1-5)', type: 'number' },
    {
      name: 'cardColor',
      title: 'Card Colour',
      type: 'string',
      options: { list: ['cream', 'strawberry', 'caramel'] },
    },
    {
      name: 'avatarTheme',
      title: 'Avatar Colour',
      type: 'string',
      options: { list: ['chocolate', 'butter'] },
    },
    { name: 'order', title: 'Sort Order', type: 'number' },
  ],
};

export const instagramPostSanitySchema = {
  name: 'instagramPost',
  title: 'Instagram Wall Tile',
  type: 'document',
  fields: [
    { name: 'handle', title: 'Handle', type: 'string' },
    { name: 'caption', title: 'Caption', type: 'string' },
    { name: 'image', title: 'Photo', type: 'image', options: { hotspot: true } },
    { name: 'imageAlt', title: 'Image Alt Text', type: 'string' },
    { name: 'permalink', title: 'Instagram URL', type: 'url' },
    { name: 'featuredSpan', title: 'Tall 2-row Tile', type: 'boolean' },
    { name: 'order', title: 'Sort Order', type: 'number' },
  ],
};
