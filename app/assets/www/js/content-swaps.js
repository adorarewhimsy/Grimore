// What to use when you do not have an ingredient. Names match other ingredients, so the app can check your shelf.
const SWAPS = Object.fromEntries(`
Rosemary|Garden sage, Juniper, Bay leaf
Lavender|Chamomile, Lemon balm, Violet
Mugwort|Wormwood, Jasmine, Star anise
Bay leaf|Rosemary, Cinnamon, Oak
Cinnamon|Allspice, Ginger, Clove
Chamomile|Lemon balm, Lavender, Calendula
Garden sage|Rosemary, Cedar, Juniper
Thyme|Marjoram, Rosemary, Oregano
Basil|Mint, Dill, Clover
Mint|Basil, Lemon balm, Clover
Rose|Hibiscus, Violet, Jasmine
Jasmine|Rose, Mugwort, Sandalwood
Yarrow|Thyme, Rose, Calendula
Vervain|Yarrow, Mugwort, Hyssop
Dandelion|Calendula, Chamomile, Feather
Clove|Allspice, Nutmeg, Cinnamon
Patchouli|Cedar, Oak, Sandalwood
Nettle|Blessed thistle, Black pepper, Rue
Elderberry and elder flower|Hawthorn, Yarrow, Rosemary
Rue|Hyssop, Rosemary, Lemon
Wormwood|Mugwort, Rue, Mullein
Calendula|Chamomile, St. John's wort, Dandelion
Lemon balm|Chamomile, Mint, Lemon
St. John's wort|Calendula, Chamomile, Yarrow
Hyssop|Lavender, Lemon, Rosemary
Angelica|Rosemary, Hyssop, Frankincense
Valerian|Hops, Chamomile, Lavender
Passionflower|Chamomile, Lemon balm, Skullcap
Hops|Chamomile, Valerian, Lavender
Juniper|Rosemary, Cedar, Pine
Pine|Cedar, Juniper, Rosemary
Fennel|Dill, Star anise, Coriander
Dill|Fennel, Basil, Parsley
Parsley|Basil, Rosemary, Coriander
Coriander|Cardamom, Dill, Rose
Marjoram|Oregano, Thyme, Basil
Oregano|Marjoram, Basil, Thyme
Ginger|Cinnamon, Black pepper, Turmeric
Turmeric|Ginger, Salt, Calendula
Nutmeg|Allspice, Clove, Cinnamon
Cardamom|Coriander, Cinnamon, Vanilla
Star anise|Fennel, Clove, Mugwort
Allspice|Clove, Cinnamon, Nutmeg
Vanilla|Honey, Cardamom, Rose
Hibiscus|Rose, Jasmine, Violet
Violet|Lavender, Rose, Lilac
Honeysuckle|Clover, Mint, Jasmine
Lilac|Lavender, Violet, Rose
Hawthorn|Rose, Blessed thistle, Rosemary
Willow|Jasmine, Moon water, Ivy
Oak|Bay leaf, Cedar, Ivy
Ivy|Willow, Rosemary, Holly
Holly|Ivy, Pine, Rosemary
Clover|Basil, Mint, Honeysuckle
Plantain leaf|Yarrow, Nettle, Thyme
Burdock|Nettle, Rosemary, Dandelion
Mullein|Garden sage, Wormwood, Thyme
Skullcap|Lavender, Passionflower, Lemon balm
Eucalyptus|Mint, Pine, Rosemary
Lemongrass|Lemon, Lemon balm, Mint
Blessed thistle|Nettle, Hawthorn, Rue
Mandrake|Ginger, Burdock, Oak
Belladonna|Mugwort, Violet, Lavender
Clear quartz|White candle, Selenite, Moon water
Amethyst|Lepidolite, Sodalite, Purple candle
Rose quartz|Rhodonite, Pink candle, Rose
Black tourmaline|Smoky quartz, Black onyx, Hematite
Obsidian|Black onyx, Jet, Black tourmaline
Selenite|Clear quartz, Moonstone, White candle
Moonstone|Selenite, Pearl, Labradorite
Citrine|Pyrite, Sunstone, Yellow candle
Tiger's eye|Citrine, Carnelian, Pyrite
Labradorite|Moonstone, Iolite, Amethyst
Lapis lazuli|Sodalite, Azurite, Blue candle
Carnelian|Sunstone, Red jasper, Orange candle
Green aventurine|Jade, Moss agate, Green candle
Hematite|Smoky quartz, Lodestone, Iron nail
Malachite|Chrysocolla, Green aventurine, Emerald
White candle|Yellow candle, Blue candle, Pink candle
Black candle|White candle, Purple candle, Blue candle
Red candle|White candle, Orange candle, Pink candle
Pink candle|White candle, Red candle
Orange candle|White candle, Yellow candle, Red candle
Yellow candle|White candle, Orange candle
Green candle|White candle, Yellow candle
Blue candle|White candle, Purple candle
Purple candle|White candle, Blue candle
Frankincense|Sandalwood, Cedar, Rosemary
Myrrh|Frankincense, Sandalwood, Cedar
Dragon's blood|Frankincense, Cinnamon, Red candle
Sandalwood|Frankincense, Cedar, Jasmine
Cedar|Pine, Juniper, Sandalwood
Olive oil|Honey, Moon water
Salt|Black pepper, Eggshell, Rosemary
Black pepper|Ginger, Garlic, Salt
Garlic|Black pepper, Clove, Salt
Honey|Vanilla, Apple, Rose
Lemon|Lemon balm, Lemongrass, Hyssop
Eggshell|Salt, Black pepper, Rosemary
Apple|Rose, Honey, Lemon
Moon water|Selenite, Moonstone, Salt
Feather|Dandelion, Lavender, Yellow candle
Iron nail|Hematite, Lodestone, Black pepper
Graveyard dirt|Patchouli, Mullein, Myrrh
Smoky quartz|Black tourmaline, Hematite, Obsidian
Rutilated quartz|Clear quartz, Citrine, Sunstone
Ametrine|Amethyst, Citrine, Fluorite
Fluorite|Sodalite, Amethyst, Clear quartz
Pyrite|Citrine, Tiger's eye, Cinnamon
Jade|Green aventurine, Moss agate, Peridot
Red jasper|Carnelian, Garnet, Bloodstone
Ocean jasper|Moss agate, Aquamarine, Unakite
Moss agate|Green aventurine, Jade, Unakite
Blue lace agate|Aquamarine, Angelite, Celestite
Bloodstone|Red jasper, Garnet, Hematite
Black onyx|Obsidian, Jet, Black tourmaline
Snowflake obsidian|Obsidian, Black onyx, Smoky quartz
Garnet|Ruby, Red jasper, Carnelian
Ruby|Garnet, Carnelian, Red candle
Emerald|Peridot, Jade, Green aventurine
Sapphire|Lapis lazuli, Iolite, Sodalite
Aquamarine|Blue lace agate, Amazonite, Moon water
Turquoise|Amazonite, Chrysocolla, Howlite
Amazonite|Turquoise, Aquamarine, Green aventurine
Sodalite|Lapis lazuli, Azurite, Fluorite
Celestite|Angelite, Selenite, Blue lace agate
Angelite|Celestite, Blue lace agate, Selenite
Howlite|Moonstone, Lepidolite, Selenite
Lepidolite|Amethyst, Howlite, Lavender
Kyanite|Selenite, Sodalite, Blue lace agate
Rhodonite|Rose quartz, Rhodochrosite, Unakite
Rhodochrosite|Rose quartz, Rhodonite, Pink candle
Sunstone|Carnelian, Citrine, Amber
Peridot|Emerald, Jade, Green aventurine
Opal|Labradorite, Moonstone, Pearl
Iolite|Labradorite, Sapphire, Amethyst
Unakite|Moss agate, Rhodonite, Jade
Apatite|Fluorite, Blue lace agate, Citrine
Chrysocolla|Turquoise, Amazonite, Malachite
Azurite|Lapis lazuli, Sodalite, Amethyst
Shungite|Black tourmaline, Jet, Obsidian
Jet|Black onyx, Obsidian, Smoky quartz
Amber|Sunstone, Citrine, Honey
Lodestone|Hematite, Rose quartz, Iron nail
Moldavite|Labradorite, Clear quartz, Obsidian
Pearl|Moonstone, Selenite, Moon water
`.trim().split('\n').map(l => l.split('|')));
